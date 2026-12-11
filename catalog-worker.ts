import app from 'vinext/server/app-router-entry';

type Bindings = NonNullable<Parameters<typeof app.fetch>[1]>;
type Context = NonNullable<Parameters<typeof app.fetch>[2]>;

export default {
  async fetch(request: Request, env: Bindings, ctx: Context) {
    const url = new URL(request.url);
    const accept = request.headers.get('accept') ?? '';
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
