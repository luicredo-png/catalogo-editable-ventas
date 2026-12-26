import app from 'vinext/server/app-router-entry';
import { CATALOG_CREATOR } from './lib/creator-domains';

type Bindings = NonNullable<Parameters<typeof app.fetch>[1]>;
type Context = NonNullable<Parameters<typeof app.fetch>[2]>;

export default {
  async fetch(request: Request, env: Bindings, ctx: Context) {
    const url = new URL(request.url);
    const accept = request.headers.get('accept') ?? '';
    const assets = (env as unknown as {
      ASSETS?: { fetch: (request: Request) => Promise<Response> };
    }).ASSETS;
    const isTenantShell =
      url.pathname === '/' &&
      url.hostname.endsWith('.xn--micatlogo-41a.shop') &&
      url.hostname !== CATALOG_CREATOR;

    // Tenant home pages are client-rendered after the catalog data loads.
    // Serve the prebuilt shell directly so a large catalog cannot exhaust the
    // Worker CPU budget during the initial HTML render (Cloudflare 1102).
    if (
      assets && isTenantShell && url.search === '' && request.method === 'GET' &&
      accept.includes('text/html') && !request.headers.has('rsc') &&
      !request.headers.has('next-router-state-tree') && !request.headers.has('range')
    ) {
      const shell = await assets.fetch(new Request(new URL('/', request.url)));
      const headers = new Headers(shell.headers);
      headers.set('content-type', 'text/html; charset=UTF-8');
      headers.set('cache-control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600');
      return new Response(shell.body, { status: shell.status, headers });
    }

    if (
      url.hostname !== 'gmpaonyx.xn--micatlogo-41a.shop' ||
      url.pathname !== '/' || url.search || request.method !== 'GET' ||
      !accept.includes('text/html') || request.headers.has('rsc') ||
      request.headers.has('next-router-state-tree') || request.headers.has('range')
    ) {
      return app.fetch(request, env, ctx);
    }

    // The public document is only the boot screen. Catalog data and editing
    // permissions are still fetched separately via their existing routes.
    const cache = (caches as CacheStorage & { default?: Cache }).default;
    const key = new Request(new URL('/?catalog-shell=v1', url));
    const cached = await cache?.match(key).catch(() => undefined);
    if (cached) {
      const served = new Response(cached.body, cached);
      served.headers.set('X-Catalog-Shell', 'HIT');
      return served;
    }

    const document = new Request(url, { headers: { accept: 'text/html' } });
    const response = await app.fetch(document, env, ctx);
    if (!cache || !response.ok || response.headers.has('set-cookie') ||
        !response.headers.get('content-type')?.includes('text/html')) return response;

    const served = new Response(response.body, response);
    served.headers.set('Cache-Control', 'public, max-age=0, s-maxage=300');
    served.headers.set('X-Catalog-Shell', 'MISS');
    ctx.waitUntil?.(cache.put(key, served.clone()).catch(() => {}));
    return served;
  },
};
