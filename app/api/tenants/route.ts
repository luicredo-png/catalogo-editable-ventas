import { env } from 'cloudflare:workers';
import { authorize, privateError } from '@/lib/admin-auth';
import { hashPassword } from '@/lib/passwords';
import { CATALOG_CREATOR } from '@/lib/creator-domains';
const RUBROS=['restaurantes','comida-rapida','detalles-romanticos','ropa','mujer','zapatos-mujer','perfumeria','postres','accesorios'];
function usernameFromBusiness(name:string){return name.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48)}
async function owner(request:Request){
 if(new URL(request.url).hostname!==CATALOG_CREATOR)return privateError(404,'not_found');
 const admin=await authorize(request,env);
 return admin instanceof Response?admin:!admin.owner?privateError(403,'owner_required'):null;
}
export async function GET(request:Request){
 if(new URL(request.url).searchParams.get("format")==="imeram")return imeramTemplate(request);
const denied=await owner(request);if(denied)return denied;const rows=await env.DB.prepare("SELECT s.id,s.slug,s.name,s.template_key AS templateKey,s.created_at AS createdAt,(SELECT a.email FROM catalog_admins a WHERE a.store_id=s.id AND a.active=1 LIMIT 1) AS username FROM stores s WHERE s.owner_id LIKE 'tenant:%' ORDER BY s.id DESC LIMIT 1000").all();return Response.json({clients:rows.results},{headers:{'Cache-Control':'private, no-store'}})}
export async function POST(request:Request){
 if(new URL(request.url).searchParams.get("format")==="imeram")return imeramTemplate(request);

 const denied=await owner(request);if(denied)return denied;
 let body:Record<string,unknown>;try{body=await request.json<Record<string,unknown>>()}catch{return privateError(400,'invalid_request')}
 if(!body||typeof body!=='object'||Array.isArray(body))return privateError(400,'invalid_request');
 const slug=String(body.slug||'').trim().toLowerCase(),name=String(body.name||'').trim(),password=String(body.password||''),templateKey=String(body.templateKey||''),username=usernameFromBusiness(name);
 if(!/^[a-z0-9][a-z0-9-]{1,43}[a-z0-9]$/.test(slug)||['www','creador','admin','api','login'].includes(slug))return privateError(400,'invalid_slug');
 if(!name||name.length>80||username.length<3||password.length<12||password.length>128||!RUBROS.includes(templateKey))return privateError(400,'invalid_fields');
 try{
  const source=await env.DB.prepare('SELECT * FROM stores WHERE owner_id=? AND template_key=?').bind('public:catalog-demo',templateKey).first<Record<string,unknown>>();
  if(!source)return privateError(404,'template_not_found');
  const passwordHash=await hashPassword(password),createdAt=new Date().toISOString();
  const record:Record<string,unknown>={...source,owner_id:'tenant:'+slug,owner_email:'',slug,name,created_at:createdAt};delete record.id;
  if(slug === 'imeram'){
    Object.assign(record,{whatsapp:'51991828926',instagram:'',facebook:'',location_url:'',tiktok_url:'',background_image:'',collection_background_image:'',logo_url:'',hero_image:'',promo_text:'',hero_eyebrow:'IMERAM',hero_description:'Ferretería eléctrica en Espinar',hero_highlight:'',hero_cta_label:'Ver productos',catalog_title:'Catálogo de productos',surface_background_image:'',category_settings:JSON.stringify([{key:'__CART_SETTINGS__',label:'on'}]),whatsapp_message:'Hola, me interesa {producto}. {opciones}'});
  }
  const columns=Object.keys(record).filter(k=>/^[a-z_]+$/.test(k));
  await env.DB.batch([
   env.DB.prepare('INSERT INTO stores ('+columns.join(',')+') VALUES ('+columns.map(()=>'?').join(',')+')').bind(...columns.map(k=>record[k]??'')),
   env.DB.prepare('INSERT INTO catalog_admins(id,store_id,email,password_hash,active,created_at) SELECT ?,id,?,?,1,? FROM stores WHERE slug=?').bind(crypto.randomUUID(),username,passwordHash,createdAt,slug),
   ...(slug === "imeram" ? [] : [env.DB.prepare('INSERT INTO products (store_id,name,category,description,price,old_price,image,options_json,whatsapp_message,active,sort_order) SELECT (SELECT id FROM stores WHERE slug=?),name,category,description,price,old_price,image,options_json,whatsapp_message,active,sort_order FROM products WHERE store_id=?').bind(slug,Number(source.id))]),
  ]);
  const row=await env.DB.prepare('SELECT id FROM stores WHERE slug=?').bind(slug).first<{id:number}>();
  if(!row?.id)return privateError(503,'creation_incomplete');
  return Response.json({client:{id:row.id,slug,name,username,templateKey,createdAt,catalogUrl:'https://'+slug+'.micatálogo.shop',adminUrl:'https://'+slug+'.micatálogo.shop/login'}},{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(error){
  console.error(JSON.stringify({event:'tenant_creation_failed',slug,reason:error instanceof Error?error.message:'unknown'}));
  if(String(error).includes('UNIQUE'))return privateError(409,'slug_exists');
  return privateError(503,'creation_failed');
 }
}

export async function PATCH(request:Request){
 const denied=await owner(request);if(denied)return denied;
 let body:Record<string,unknown>;try{body=await request.json<Record<string,unknown>>()}catch{return privateError(400,'invalid_request')}
 const id=Number(body.id),slug=String(body.slug||'').trim().toLowerCase(),password=String(body.password||'');
 if(!Number.isInteger(id)||id<1||!/^[a-z0-9][a-z0-9-]{1,43}[a-z0-9]$/.test(slug)||password.length<12||password.length>128)return privateError(400,'invalid_fields');
 const tenant=await env.DB.prepare("SELECT id FROM stores WHERE id=? AND slug=? AND owner_id LIKE 'tenant:%'").bind(id,slug).first<{id:number}>();
 if(!tenant)return privateError(404,'client_not_found');
 const passwordHash=await hashPassword(password);
 await env.DB.batch([
  env.DB.prepare('UPDATE catalog_admins SET password_hash=? WHERE store_id=? AND active=1').bind(passwordHash,id),
  env.DB.prepare('DELETE FROM catalog_sessions WHERE user_id IN (SELECT id FROM catalog_admins WHERE store_id=?)').bind(id),
 ]);
 return Response.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}

export async function DELETE(request:Request){
 const denied=await owner(request);if(denied)return denied;
 let body:Record<string,unknown>;try{body=await request.json<Record<string,unknown>>()}catch{return privateError(400,'invalid_request')}
 const id=Number(body.id),slug=String(body.slug||'').trim().toLowerCase();
 if(!Number.isInteger(id)||id<1||!/^[a-z0-9][a-z0-9-]{1,43}[a-z0-9]$/.test(slug))return privateError(400,'invalid_fields');
 const tenant=await env.DB.prepare("SELECT id FROM stores WHERE id=? AND slug=? AND owner_id LIKE 'tenant:%'").bind(id,slug).first<{id:number}>();
 if(!tenant)return privateError(404,'client_not_found');
 await env.DB.batch([
  env.DB.prepare('DELETE FROM catalog_sessions WHERE user_id IN (SELECT id FROM catalog_admins WHERE store_id=?)').bind(id),
  env.DB.prepare('DELETE FROM catalog_admins WHERE store_id=?').bind(id),
  env.DB.prepare('DELETE FROM products WHERE store_id=?').bind(id),
  env.DB.prepare("DELETE FROM stores WHERE id=? AND slug=? AND owner_id LIKE 'tenant:%'").bind(id,slug),
 ]);
 return Response.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}


// Private IMERAM configuration. Only the authenticated store can provision its fixed template.
const templateDigest = "d198a63483b4ce11235897dd98af6181281bf85031194295383b8656e01e8964";
const coverImage = "https://images.pexels.com/photos/175039/pexels-photo-175039.jpeg?auto=compress&cs=tinysrgb&w=1800";
const logoImage = "data:image/webp;base64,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";
const initialProducts = [
 ["Tablero metálico para adosar IP54","Gabinetes","Modelo: Adosable · Marca: KIMBOX",89.90,"https://store.grupocoinp.com/web/image/product.template/42764/image_1024?unique=aa5a980"],
 ["Contactor magnético 3P 9 A 220 V","Control eléctrico","Modelo: LC1D09M7 · Marca: Schneider Electric",145.90,"https://download.se.com/files?p_Doc_Ref=LC1D09M7_Image&p_File_Type=rendition_1500_jpg"],
 ["Interruptor termomagnético 2 × 10 A","Protección eléctrica","Modelo: Easy9 · Marca: Schneider Electric",38.90,"https://media.falabella.com/falabellaPE/120999848_01/w=1500,h=1500,fit=cover"],
 ["Pulsador verde rasante 22 mm 1NA","Pulsadores","Modelo: Rasante · Marca: NAVIA",9.90,"https://www.promelsa.com.pe/media/catalog/product/1/0/1009189-01_1.jpg"],
 ["Caja botonera de un orificio 22 mm","Pulsadores","Modelo: PVC · Marca: Steck",14.90,"https://http2.mlstatic.com/D_NQ_NP_965449-MLM83912071104_042025-O-botonera-de-1-orificio-22-mm-caja-amarilla-con-negro-steck.webp"]
] as const;
async function imeramTemplate(request:Request){
 const auth=await authorize(request,env);
 if(auth instanceof Response)return auth;
 if(auth.tenant!=="imeram"||!auth.storeId||new URL(request.url).hostname!=="imeram.xn--micatlogo-41a.shop")return privateError(403,"not_allowed");
 const id=auth.storeId;
 const headers={"Cache-Control":"private, no-store","Content-Type":"text/plain; charset=utf-8","X-Content-Type-Options":"nosniff"};
 const db=env.DB;
 if(request.method==="GET"){
   const table=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='imeram_quote_formats'").first();
   if(!table)return new Response(null,{status:204,headers});
   const row=await db.prepare("SELECT payload FROM imeram_quote_formats WHERE store_id=? AND digest=?").bind(id,templateDigest).first<{payload:string}>();
   return new Response(row?.payload??null,{status:row?200:204,headers});
 }
 const payload=(await request.text()).trim();
 if(payload.length!==392520)return privateError(400,"invalid_size");
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(payload));
 const digest=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
 if(digest!==templateDigest)return privateError(400,"invalid_format");
 await db.prepare("CREATE TABLE IF NOT EXISTS imeram_quote_formats(store_id INTEGER PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE, digest TEXT NOT NULL, payload TEXT NOT NULL)").run();
 const settings=JSON.stringify([{key:"__CART_SETTINGS__",label:"on"}]);
 await db.batch([
   db.prepare("INSERT INTO imeram_quote_formats (store_id,digest,payload) VALUES (?,?,?)").bind(id,digest,payload),
   db.prepare("UPDATE stores SET template_key='accesorios',logo_url=?,hero_image=?,background_image='',collection_background_image='',surface_background_image='',category_settings=?,hero_eyebrow='Electromecánica · Espinar',catalog_title='Ferretería eléctrica',hero_description='Elige tus materiales eléctricos y solicita una cotización por WhatsApp.',hero_cta_label='Ver productos',hero_highlight='',accent='#1976ec',secondary_color='#efae24',button_color='#1665cf',heading_font='var(--font-outfit)',font_family='var(--font-outfit)',background_color='#07182d',surface_color='#102945',text_color='#ffffff',collection_background_color='#07182d' WHERE id=? AND slug='imeram'").bind(logoImage,coverImage,settings,id),
   ...initialProducts.map(([name,category,description,price,image],i)=>db.prepare("INSERT INTO products (store_id,name,category,description,price,old_price,image,options_json,whatsapp_message,active,sort_order) SELECT ?,?,?,?,?,0,?,'[]','',1,? WHERE NOT EXISTS(SELECT 1 FROM products WHERE store_id=? AND name=?)").bind(id,name,category,description,price,image,i,id,name))
 ]);
 return new Response("ok",{headers});
}
