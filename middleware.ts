import { NextResponse, type NextRequest } from 'next/server';
import { env } from 'cloudflare:workers';
import { authorize, privateError } from './lib/admin-auth';
import { CATALOG_CREATOR, CATALOG_DOMAIN, HARDWARE_GUIDE_HOST, WEBSITE_CREATOR, WEBSITE_DOMAIN, isWebsiteCatalog, siteTenantFromHost } from './lib/creator-domains';

export async function middleware(request: NextRequest) {
  const { pathname, hostname, searchParams, search } = new URL(request.url);
  const siteRoot=hostname===WEBSITE_DOMAIN||hostname===`www.${WEBSITE_DOMAIN}`;
  const catalogRoot=hostname===CATALOG_DOMAIN||hostname===`www.${CATALOG_DOMAIN}`;
  const creator=hostname===CATALOG_CREATOR||hostname===WEBSITE_CREATOR;
  const siteTenant=siteTenantFromHost(hostname);
  const siteCatalogTenant=isWebsiteCatalog(hostname);
  const siteAdminRoot=Boolean(siteTenant)&&(pathname==='/admin'||pathname.startsWith('/admin/'));
  if (pathname === '/api/auth/login' || pathname === '/api/auth/logout') return NextResponse.next();
  // Only catalog and media reads are anonymous. New APIs are private by default.
  const publicRead = ['GET','HEAD'].includes(request.method) &&
    (pathname === '/api/catalog' || pathname === '/api/accounting-landing' || pathname === '/api/demo-sites' || pathname === '/api/demo-sites/accounting' || pathname.startsWith('/api/media/'));
  // /admin is a static client shell. Its data and every mutation remain protected
  // by /api/me and the private API middleware. Avoiding a D1 lookup while serving
  // the shell keeps the Worker below the 10 ms CPU limit.
  const selfAuthorizedApi = pathname === '/api/me' || pathname.startsWith('/api/tenants') || pathname.startsWith('/api/site-tenants');
  const privateRoute = (pathname.startsWith('/api/') && !publicRead && !selfAuthorizedApi) ||
    pathname === '/inventario' || pathname.startsWith('/inventario/') ||
    pathname === '/estudio-contable/admin' || pathname.startsWith('/estudio-contable/admin/') ||
    pathname === '/demo-sitios/admin' || pathname.startsWith('/demo-sitios/admin/') ||
    (creator && pathname === '/') || siteAdminRoot;
  if (!privateRoute) {
    const home = siteRoot?'/sitios-web':catalogRoot?'/comida-rapida':siteTenant==='demo'?'/demo-sitios':hostname===HARDWARE_GUIDE_HOST?'/guia-ferretera':siteTenant&&!siteCatalogTenant?'/estudio-contable':'';
    const response = pathname==='/'&&home?NextResponse.rewrite(new URL(home+search,request.url)):NextResponse.next();
    if (hostname === 'gmpaonyx.xn--micatlogo-41a.shop' && pathname === '/') {
      response.headers.set('Link','</gmpaonyx-collection-background.webp>; rel=preload; as=image; type=image/webp; fetchpriority=high');
    }
    if (pathname === '/gmpaonyx-collection-background.webp') {
      response.headers.set('Cache-Control','public, max-age=31536000, immutable');
    }
    return response;
  }
  const admin = await authorize(request, env);
  if (admin instanceof Response) {
    if (!pathname.startsWith('/api/') && admin.status === 401) {
      const login=new URL('/login',request.url);login.searchParams.set('next',`${pathname}${new URL(request.url).search}`);return NextResponse.redirect(login);
    }
    return admin;
  }
  if (!admin.owner && (pathname.startsWith('/api/tenants') || pathname.startsWith('/api/site-tenants') || pathname.startsWith('/api/inventory') || pathname.startsWith('/inventario'))) return privateError(403, 'owner_required');
  const demoAdmin = pathname==='/demo-sitios/admin'||(siteAdminRoot&&siteTenant==='demo');
  let response=NextResponse.next();
  if(demoAdmin){
    const demo=searchParams.get('rubro');
    if(!demo||demo==='contable'){
      response=NextResponse.rewrite(new URL('/demo-sitios/admin/contabilidad',request.url));
    }else if(pathname!=='/demo-sitios/admin'){
      response=NextResponse.rewrite(new URL('/demo-sitios/admin'+search,request.url));
    }
  }else if(siteAdminRoot&&!siteCatalogTenant){
    response=NextResponse.rewrite(new URL('/estudio-contable/admin',request.url));
  }
  if (creator && pathname === '/') return NextResponse.redirect(new URL('/admin',request.url));
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}
export const config = { matcher: ['/((?!_next/static|_next/image|assets/|favicon.ico).*)'] };
