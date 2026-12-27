import {env} from 'cloudflare:workers';
import {authorize,privateError} from '@/lib/admin-auth';
import {defaultAccountingLanding,normalizeAccountingLanding} from '@/lib/accounting-landing';
import {isWebsiteCatalog,siteTenantFromHost} from '@/lib/creator-domains';
import forchLauDemo from '@/lib/forch-lau-demo.json';

const SLUG='landing-contable';
const DEMO_SLUG='demo-contable-forch-lau';
const DEMO_OWNER='public:website-demo';

function isAccountingDemo(request:Request){
 return new URL(request.url).pathname==='/api/demo-sites/accounting';
}

function siteSlug(request:Request){
 const host=new URL(request.url).hostname;
 return isWebsiteCatalog(host)?'':siteTenantFromHost(host);
}

export async function GET(request:Request){
 const demo=isAccountingDemo(request);
 const tenant=demo?'':siteSlug(request);
 const slug=demo?DEMO_SLUG:tenant||SLUG;
 const ownerId=demo?DEMO_OWNER:tenant?'site-tenant:'+tenant:'public:catalog-demo';
 let row:Record<string,unknown>|null=null;try{row=await env.DB.prepare('SELECT category_settings FROM stores WHERE slug=? AND owner_id=?').bind(slug,ownerId).first<Record<string,unknown>>()}catch{}
 let saved:unknown=null;try{saved=JSON.parse(String(row?.category_settings||'null'))}catch{}
 return Response.json({content:normalizeAccountingLanding(saved||(demo?forchLauDemo:defaultAccountingLanding))},{headers:{'Cache-Control':'public, max-age=15, stale-while-revalidate=120'}});
}

export async function PUT(request:Request){
 const admin=await authorize(request,env);if(admin instanceof Response)return admin;
 const demo=isAccountingDemo(request);
 const tenant=demo?'':siteSlug(request),slug=demo?DEMO_SLUG:tenant||SLUG;
 if(tenant){if(!admin.owner&&admin.tenant!==tenant)return privateError(403,'forbidden')}else if(!admin.owner&&!admin.demo)return privateError(403,'forbidden');
 const body=await request.json().catch(()=>null) as {content?:unknown}|null;
 const content=normalizeAccountingLanding(body?.content);
 if(content.showCatalogButton&&!content.catalogUrl)return privateError(400,'invalid_catalog_url');
 if(tenant){
  const updated=await env.DB.prepare('UPDATE stores SET name=?,whatsapp=?,category_settings=? WHERE slug=? AND owner_id=?')
   .bind(content.brand,content.whatsapp,JSON.stringify(content),slug,'site-tenant:'+tenant).run();
  if(!updated.meta.changes)return privateError(404,'site_not_found');
  return Response.json({content},{headers:{'Cache-Control':'private, no-store'}});
 }
 const saved=await env.DB.prepare(`INSERT INTO stores (owner_id,owner_email,template_key,slug,name,whatsapp,category_settings,created_at)
  VALUES (?,?,?,?,?,?,?,?)
  ON CONFLICT(slug) DO UPDATE SET name=excluded.name,whatsapp=excluded.whatsapp,category_settings=excluded.category_settings WHERE stores.owner_id=excluded.owner_id`)
  .bind(demo?DEMO_OWNER:'public:catalog-demo',demo?'publico@sitioweb.shop':'publico@catalogo.demo',demo?'site:demo-accounting':'landing-contable',slug,content.brand,content.whatsapp,JSON.stringify(content),new Date().toISOString()).run();
 if(!saved.meta.changes)return privateError(409,'site_conflict');
 return Response.json({content},{headers:{'Cache-Control':'private, no-store'}});
}
