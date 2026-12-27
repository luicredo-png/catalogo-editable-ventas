import {env} from 'cloudflare:workers';
import {authorize,privateError} from '@/lib/admin-auth';
import {defaultDemoSites,normalizeDemoSites} from '@/lib/demo-sites';

const SLUG='demo-sites-showcase';
const OWNER='public:website-demo';

export async function GET(){
 let saved:unknown;
 try{
  const row=await env.DB.prepare('SELECT category_settings FROM stores WHERE slug=? AND owner_id=?')
   .bind(SLUG,OWNER).first<{category_settings:string}>();
  if(row)saved=JSON.parse(row.category_settings);
 }catch{}
 return Response.json({content:normalizeDemoSites(saved||defaultDemoSites)},{headers:{'Cache-Control':'public, max-age=15, stale-while-revalidate=120'}});
}

export async function PUT(request:Request){
 const admin=await authorize(request,env);
 if(admin instanceof Response)return admin;
 if(!admin.owner&&!admin.demo)return privateError(403,'forbidden');
 const body=await request.json().catch(()=>null) as {content?:{demos?:unknown}}|null;
 if(!Array.isArray(body?.content?.demos))return privateError(400,'invalid_request');
 const content=normalizeDemoSites(body.content);
 if(content.demos.some(demo=>demo.showCatalogButton&&!demo.catalogUrl))return privateError(400,'invalid_catalog_url');
 const saved=await env.DB.prepare(`INSERT INTO stores(owner_id,owner_email,template_key,slug,name,whatsapp,category_settings,created_at)
  VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET category_settings=excluded.category_settings,
  name=excluded.name,whatsapp=excluded.whatsapp WHERE stores.owner_id=excluded.owner_id`)
  .bind(OWNER,'publico@sitioweb.shop','site:demo-showcase',SLUG,'Demos SitioWeb',content.demos[0].whatsapp,JSON.stringify(content),new Date().toISOString()).run();
 if(!saved.meta.changes)return privateError(409,'site_conflict');
 return Response.json({content},{headers:{'Cache-Control':'private, no-store'}});
}
