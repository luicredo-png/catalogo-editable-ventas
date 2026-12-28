'use client';

import {useEffect,useRef,useState,type ChangeEvent} from 'react';
import {defaultDemoSites,normalizeDemoSites,type DemoSite,type DemoSitesContent,type DemoPoint} from '@/lib/demo-sites';
import {normalizeCatalogUrl} from '@/lib/accounting-landing';
import {BusinessDemoView} from '../page';
import {BackgroundControls,DemoEditorPicker,ExtraSectionEditor,ExtraSectionsMenu,GalleryEditor,IconPicker,TextStyleControls,uploadLandingImage} from '../../landing-editor-controls';
import {LandingPreview,useEditorNavigation} from '../../landing-preview';
import type {LandingSector,GallerySector,SectionKind} from '@/lib/landing-backgrounds';
import './demo-admin.css';

function Field({label,value,onChange,area=false,url=false}:{label:string;value:string;onChange:(value:string)=>void;area?:boolean;url?:boolean}){
 return <label><span>{label}</span>{area
  ? <textarea rows={3} value={value} onChange={event=>onChange(event.target.value)}/>
  : <input value={value} onChange={event=>onChange(event.target.value)} inputMode={url?'url':undefined} autoComplete={url?'url':undefined}/>}
 </label>;
}

function Photo({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 async function upload(event:ChangeEvent<HTMLInputElement>){
  const input=event.currentTarget,file=input.files?.[0];
  if(!file)return;
  setBusy(true);setError('');
  try{
   onChange(await uploadLandingImage('demo-sites',file));
  }catch{
   setError('No se pudo subir la imagen.');
  }finally{
   setBusy(false);input.value='';
  }
 }
 return <div className="demo-photo">
  <Field label={label+' (enlace)'} value={value} onChange={onChange}/>
  {value&&<img src={value} alt="Vista previa de la imagen"/>}
  <label><span>{busy?'Subiendo…':'Subir una imagen'}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={busy}/></label>
  {error&&<small role="alert">{error}</small>}
 </div>;
}

function Points({label,items,onChange}:{label:string;items:DemoPoint[];onChange:(items:DemoPoint[])=>void}){
 function set(index:number,part:0|1,value:string){
  onChange(items.map((item,i):DemoPoint=>i!==index?item:part===0?[value,item[1]]:[item[0],value]));
 }
 return <div className="demo-editor-cards">{items.map(([title,description],index)=><fieldset key={index}>
  <legend>{label} {index+1}</legend>
  <Field label="Título" value={title} onChange={value=>set(index,0,value)}/>
  <Field label="Descripción" value={description} area onChange={value=>set(index,1,value)}/>
 </fieldset>)}</div>;
}

const brandFields=[
 ['brand','Nombre de la marca'],['brandLine','Texto debajo de la marca'],['tag','Etiqueta superior'],
 ['title','Título principal'],['copy','Descripción'],['cta','Botón de portada'],['contactCta','Botón de contacto'],
] as const;
const sectionFields=[
 ['sectionTitle','Título de la sección'],['sectionIntro','Introducción'],['actionLabel','Texto del botón de cada tarjeta'],
] as const;
const contactFields=[['whatsapp','WhatsApp'],['phone','Teléfono visible'],['address','Dirección'],['email','Correo']] as const;

const editorSections=[
 ['header','Cabecera','.company-nav'],['cover','Portada','#inicio'],
 ['highlights','Destacados de portada','.business-pillars'],['about','Presentación','#nosotros'],
 ['approach','Pasos de atención','#proceso'],['services','Servicios','#servicios'],
 ['benefits','Beneficios','#beneficios'],['closing','Cierre','.business-closing'],
 ['marquee','Marquesina','.client-marquee'],['contact','Contacto','#contacto'],
 ['catalog','Botón de catálogo','.business-actions'],
] as const;

export default function DemoSitesAdmin(){
 const [content,setContent]=useState<DemoSitesContent>(defaultDemoSites);
 const [selected,setSelected]=useState(defaultDemoSites.demos[0].id);
 const [loading,setLoading]=useState(true),[loadFailed,setLoadFailed]=useState(false);
 const [saving,setSaving]=useState(false),[notice,setNotice]=useState('');
 const [dirty,setDirty]=useState(false);
 const [showPreview,setShowPreview]=useState(false),[previewTarget,setPreviewTarget]=useState('#inicio');
 const [clientLists,setClientLists]=useState<Record<string,string>>({});
 const site=content.demos.find(item=>item.id===selected)||content.demos[0];
 const editorRef=useRef<HTMLElement>(null);
 const [sector,scrollToSector]=useEditorNavigation(editorRef,!loading);
 const previewSelector=(id:string)=>id==='marquee'&&!site.showClientMarquee?'.business-closing':editorSections.find(section=>section[0]===id)?.[2]??'#'+id;
 useEffect(()=>{
  const form=editorRef.current;
  if(!form)return;
  form.querySelector('[data-editing]')?.removeAttribute('data-editing');
  form.querySelector('[data-editor-sector="'+CSS.escape(sector)+'"]')?.setAttribute('data-editing','');
 },[sector]);
 const chooseSector=(id:string)=>{scrollToSector(id);setPreviewTarget(previewSelector(id))};
 useEffect(()=>{
  setSelected(new URLSearchParams(location.search).get('rubro')||defaultDemoSites.demos[0].id);
  fetch('/api/demo-sites',{cache:'no-store'}).then(async response=>{
   if(response.status===401){location.replace('/login?next=%2Fdemo-sitios%2Fadmin');return}
   if(!response.ok)throw Error();
   setContent(normalizeDemoSites((await response.json() as {content:unknown}).content));
  }).catch(()=>{setLoadFailed(true);setNotice('No se pudieron cargar los demos. Recarga esta página.')}).finally(()=>setLoading(false));
 },[]);
 const select=(id:string)=>{
  setSelected(id);setNotice('');chooseSector('cover');
  const url=new URL(location.href);
  url.searchParams.set('rubro',id);history.replaceState(null,'',url);
 };
 const patch=(values:Partial<DemoSite>)=>{
  setDirty(true);
  setContent(current=>({...current,demos:current.demos.map(item=>item.id===site.id?{...item,...values}:item)}));
 };
 function card(index:number,part:0|1|2,value:string){
  patch({cards:site.cards.map((item,i)=>{
   if(i!==index)return item;
   const updated:[string,string,string]=[...item];updated[part]=value;
   return updated;
  })});
 }
 function focusPreview(event:React.FocusEvent<HTMLElement>){
  const card=event.target.closest<HTMLElement>('[data-editor-sector]');
  if(card?.dataset.editorSector)setPreviewTarget(previewSelector(card.dataset.editorSector));
 }
 async function save(){
  if(loadFailed)return;
  const invalid=content.demos.find(demo=>demo.showCatalogButton&&!normalizeCatalogUrl(demo.catalogUrl));
  if(invalid){
   select(invalid.id);chooseSector('catalog');
   setNotice('Ingresa un enlace válido para mostrar el botón Ver catálogo.');
   return;
  }
  setSaving(true);setNotice('');
  try{
   const response=await fetch('/api/demo-sites',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({content})});
   if(response.status===401){location.replace('/login?next=%2Fdemo-sitios%2Fadmin');return}
   setNotice(response.ok?'Cambios publicados correctamente.':'No se pudo guardar. Intenta nuevamente.');
   if(response.ok)setDirty(false);
  }catch{
   setNotice('No se pudo guardar. Intenta nuevamente.');
  }finally{
   setSaving(false);
  }
 }
 const uploadFile=(file:File)=>uploadLandingImage('demo-sites',file);
 const styleEditor=(id:LandingSector)=><TextStyleControls value={site.textStyles[id]} onChange={style=>patch({textStyles:{...site.textStyles,[id]:style}})}/>;
 const galleryEditor=(id:GallerySector,original:string)=><GalleryEditor value={site.galleries[id]} original={original} upload={uploadFile} onChange={gallery=>patch({galleries:{...site.galleries,[id]:gallery}})}/>;
 const addSection=(kind:SectionKind)=>{
  if(site.extraSections.length>=12)return;
  const id='extra-'+crypto.randomUUID();
  patch({extraSections:[...site.extraSections,{id,title:'',text:'',image:'',kind,entries:kind==='faq'||kind==='stats'||kind==='testimonials'?[{title:'',text:''}]:[],cards:kind==='icons'?[{icon:'check',title:'',text:''}]:[]}]});
  chooseSector(id);
 };
 const background=(id:LandingSector)=><BackgroundControls
  first={site.dark} second={site.accent} value={site.backgrounds[id]}
  overImage={id==='closing'||(id==='cover'&&site.id==='inmobiliaria')}
  onChange={value=>{
   const backgrounds={...site.backgrounds};
   if(value)backgrounds[id]=value;else delete backgrounds[id];
   patch({backgrounds});
  }}
 />;
 const menuButton=([id,label]:typeof editorSections[number])=><button key={id} type="button" aria-pressed={sector===id} onClick={()=>chooseSector(id)}>{label}</button>;
 if(loading)return <main className="demo-admin-loading">Abriendo editor…</main>;
 return <main className="demo-editor-layout landing-studio">
  <aside className="demo-editor-menu">
   <a href="/">SITIOWEB.SHOP</a>
   <DemoEditorPicker selected={site.id} onSelect={select} onLeave={()=>!dirty||window.confirm('Hay cambios sin guardar. ¿Quieres salir del editor de estos demos?')}/>
   <nav className="landing-studio-sectors" aria-label="Secciones del demo">
    {editorSections.slice(0,8).map(menuButton)}
    <ExtraSectionsMenu items={site.extraSections} selected={sector} onSelect={chooseSector} onAdd={addSection}/>
    {editorSections.slice(8).map(menuButton)}
   </nav>
   <a href={`/demo-sitios?rubro=${site.id}`} target="_blank" rel="noreferrer">Ver demo publicado ↗</a>
  </aside>
  <section ref={editorRef} className="demo-editor-form landing-studio-form" onFocusCapture={focusPreview}>
   <header><h1>Editor del sitio web</h1><button onClick={save} disabled={saving||loadFailed}>{saving?'Guardando…':'Guardar y publicar'}</button></header>
   {notice&&<p className="demo-editor-notice" role="status">{notice}</p>}
   <button className="landing-preview-open" type="button" onClick={()=>setShowPreview(true)}>Ver vista previa</button>
   <article className="landing-studio-card" data-editor-sector="header"><h2>Marca y navegación</h2>{styleEditor('header')}{background('header')}<div className="demo-editor-fields">
     {brandFields.filter(([key])=>['brand','brandLine','contactCta'].includes(key)).map(([key,label])=><Field key={key} label={label} value={site[key]} onChange={value=>patch({[key]:value})}/>)}
     <label><span>Color principal</span><input type="color" value={site.accent} onChange={event=>patch({accent:event.target.value})}/></label>
     <label><span>Color oscuro</span><input type="color" value={site.dark} onChange={event=>patch({dark:event.target.value})}/></label>
   </div></article>
   <article className="landing-studio-card" data-editor-sector="cover"><h2>Contenido de portada</h2>{styleEditor('cover')}{background('cover')}<div className="demo-editor-fields">
     {brandFields.filter(([key])=>!['brand','brandLine','contactCta'].includes(key)).map(([key,label])=><Field key={key} label={label} value={site[key]} area={key==='copy'||key==='title'} onChange={value=>patch({[key]:value})}/>)}
     <Photo label="Imagen de portada" value={site.image} onChange={image=>patch({image})}/>
   </div>{galleryEditor('cover',site.image)}</article>
   <article className="landing-studio-card" data-editor-sector="highlights"><h2>Destacados de portada</h2>{styleEditor('highlights')}{background('highlights')}<Points label="Destacado" items={site.pillars} onChange={pillars=>patch({pillars})}/></article>
   <article className="landing-studio-card" data-editor-sector="about"><h2>Presentación</h2>{styleEditor('about')}{background('about')}<div className="demo-editor-fields">
    <Field label="Título" value={site.aboutTitle} onChange={aboutTitle=>patch({aboutTitle})}/>
    <Field label="Texto" value={site.about} area onChange={about=>patch({about})}/>
    <Photo label="Imagen de presentación" value={site.aboutImage} onChange={aboutImage=>patch({aboutImage})}/>
   </div>{galleryEditor('about',site.aboutImage)}</article>
   <article className="landing-studio-card" data-editor-sector="approach"><h2>Pasos de atención</h2>{styleEditor('approach')}{background('approach')}<div className="demo-editor-fields">
    <Field label="Título" value={site.processTitle} onChange={processTitle=>patch({processTitle})}/>
    {Array.from({length:3},(_,index)=><Field key={index} label={`Paso ${index+1}`} value={site.steps[index]||''} onChange={value=>patch({steps:Array.from({length:3},(_,i)=>i===index?value:site.steps[i]||'')})}/>)}
    <Photo label="Imagen de pasos de atención" value={site.processImage} onChange={processImage=>patch({processImage})}/>
   </div>{galleryEditor('approach',site.processImage)}</article>
   <article className="landing-studio-card" data-editor-sector="services"><h2>Tarjetas y servicios</h2>{styleEditor('services')}{background('services')}
    <div className="demo-editor-fields">{sectionFields.map(([key,label])=><Field key={key} label={label} value={site[key]} onChange={value=>patch({[key]:value})}/>)}</div>
    <div className="demo-editor-cards">{site.cards.map((item,index)=><fieldset key={index}><legend>Tarjeta {index+1}</legend>
     <IconPicker value={item[0]} onChange={value=>card(index,0,value)}/>
     <Field label="Título" value={item[1]} onChange={value=>card(index,1,value)}/>
     <Field label="Descripción" value={item[2]} area onChange={value=>card(index,2,value)}/>
    </fieldset>)}</div>
   </article>
   <article className="landing-studio-card" data-editor-sector="benefits"><h2>Beneficios</h2>{styleEditor('benefits')}{background('benefits')}<div className="demo-editor-fields">
    <Field label="Título de beneficios" value={site.whyTitle} onChange={whyTitle=>patch({whyTitle})}/>
    <Field label="Introducción" value={site.whyIntro} area onChange={whyIntro=>patch({whyIntro})}/>
    <Photo label="Imagen de beneficios" value={site.whyImage} onChange={whyImage=>patch({whyImage})}/>
   </div><Points label="Beneficio" items={site.reasons} onChange={reasons=>patch({reasons})}/>{galleryEditor('benefits',site.whyImage)}</article>
   <article className="landing-studio-card" data-editor-sector="closing"><h2>Cierre</h2>{styleEditor('closing')}{background('closing')}<div className="demo-editor-fields">
    <Field label="Título" value={site.closingTitle} onChange={closingTitle=>patch({closingTitle})}/>
    <Field label="Texto" value={site.closingCopy} area onChange={closingCopy=>patch({closingCopy})}/>
    <Photo label="Imagen de cierre" value={site.closingImage} onChange={closingImage=>patch({closingImage})}/>
   </div>{galleryEditor('closing',site.closingImage)}</article>
   {site.extraSections.map(item=><article className="landing-studio-card" data-editor-sector={item.id} key={site.id+item.id}><ExtraSectionEditor item={item} items={site.extraSections} onChange={extraSections=>patch({extraSections})} onRemove={()=>chooseSector('closing')} uploadFile={uploadFile} uploadImage={onChange=><Photo label="Imagen de la sección" value={item.image} onChange={onChange}/>} /></article>)}
   <article className="landing-studio-card" data-editor-sector="marquee"><h2>Marquesina</h2>{styleEditor('marquee')}{background('marquee')}
    <label className="demo-editor-toggle"><input type="checkbox" checked={site.showClientMarquee} onChange={event=>patch({showClientMarquee:event.target.checked})}/> Mostrar marquesina</label>
    <div className="demo-editor-fields">
     <Field label="Título de la marquesina" value={site.marqueeTitle} onChange={marqueeTitle=>patch({marqueeTitle})}/>
     <Field label="Nombres de clientes (separados por coma)" value={clientLists[site.id]??site.clients.join(', ')} area onChange={value=>{setClientLists(current=>({...current,[site.id]:value}));patch({clients:value.split(',').map(item=>item.trim()).filter(Boolean)})}}/>
     {site.clientLogos.map((logo,index)=><div className="demo-photo" key={index}>
      <Photo label={`Logo ${index+1}`} value={logo} onChange={value=>patch({clientLogos:site.clientLogos.map((item,i)=>i===index?value:item)})}/>
      <button type="button" onClick={()=>patch({clientLogos:site.clientLogos.filter((_,i)=>i!==index)})}>Quitar logo</button>
     </div>)}
     {site.clientLogos.length<20&&<button type="button" onClick={()=>patch({clientLogos:[...site.clientLogos,'']})}>Añadir logo</button>}
    </div>
   </article>
   <article className="landing-studio-card" data-editor-sector="contact"><h2>Contacto</h2>{styleEditor('contact')}{background('contact')}<div className="demo-editor-fields">
    {contactFields.map(([key,label])=><Field key={key} label={label} value={site[key]} onChange={value=>patch({[key]:value})}/>)}
   </div></article>
   <article className="landing-studio-card" data-editor-sector="catalog"><h2>Botón de catálogo</h2>
    <label className="demo-editor-toggle"><input type="checkbox" checked={site.showCatalogButton} onChange={event=>patch({showCatalogButton:event.target.checked})}/> Mostrar botón «Ver catálogo»</label>
    <div className="demo-editor-fields"><Field label="Enlace del catálogo" url value={site.catalogUrl} onChange={catalogUrl=>patch({catalogUrl})}/></div>
   </article>
  </section>
  <LandingPreview siteKey={site.id} target={previewTarget} publicHref={`/demo-sitios?rubro=${site.id}`} expanded={showPreview} onExpand={setShowPreview}>
   <BusinessDemoView key={site.id} demo={site} preview/>
  </LandingPreview>
 </main>;
}
