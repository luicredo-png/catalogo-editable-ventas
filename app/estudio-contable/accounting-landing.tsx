'use client';
import dynamic from 'next/dynamic';
import {HARDWARE_GUIDE_HOST} from '@/lib/creator-domains';
const GuiaFerretera=dynamic(()=>import('./guia-ferretera'),{ssr:false});
import {useEffect,useRef,useState,type ChangeEvent,type CSSProperties} from 'react';
import {LandingGallery} from '../landing-gallery';
import {ClientMarquee,ExtraLandingSections,useLandingReveal} from '../landing-effects';
import {LandingPreview,useEditorNavigation} from '../landing-preview';
import {Icon} from '../landing-icons';
import {BackgroundControls,DemoEditorPicker,ExtraSectionEditor,ExtraSectionsMenu,GalleryEditor,IconPicker,TextStyleControls,uploadLandingImage} from '../landing-editor-controls';
import {landingTextProps,sectorBackgroundStyle,type LandingSector,type SectionKind,type GallerySector} from '@/lib/landing-backgrounds';
import {defaultAccountingLanding,normalizeAccountingLanding,normalizeCatalogUrl,type AccountingLanding,type LandingItem} from '@/lib/accounting-landing';

const landingFonts:Record<string,string>={outfit:'var(--font-outfit),Arial,sans-serif',space:'var(--font-space),Arial,sans-serif',inter:'var(--font-inter),Arial,sans-serif',playfair:'var(--font-playfair),Georgia,serif',oswald:'var(--font-oswald),Arial,sans-serif',cinzel:'var(--font-cinzel),Georgia,serif'};
const fontOptions=[['outfit','Outfit moderna'],['space','Space Grotesk'],['inter','Inter limpia'],['playfair','Playfair elegante'],['oswald','Oswald firme'],['cinzel','Cinzel clásica']];

function wa(content:AccountingLanding,text:string){return `https://api.whatsapp.com/send?phone=${content.whatsapp.replace(/\D/g,'')}&text=${encodeURIComponent(text)}`}
function BrandLogo({content}:{content:AccountingLanding}){return <img className="accounting-logo" src={content.logoImage} alt={`Logo de ${content.brand}`}/>}
function socialHref(value:string,network?:'instagram'|'facebook'){const clean=value.trim();if(!clean)return '';if(/^https?:\/\//i.test(clean))return clean;if(!network)return `https://${clean}`;return `https://${network}.com/${clean.replace(/^@/,'').replace(/^\/+|\/+$/g,'')}`}
function AccountingSocials({content}:{content:AccountingLanding}){const links=[{name:'Instagram',href:socialHref(content.instagram,'instagram'),icon:<img src="/social/instagram.svg" alt=""/>},{name:'Facebook',href:socialHref(content.facebook,'facebook'),icon:<img src="/social/facebook.svg" alt=""/>},{name:'TikTok',href:socialHref(content.tiktokUrl),icon:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3h3c.3 1.8 1.4 3 3.1 3.5v3a8.2 8.2 0 0 1-3.1-1v6.1a5.4 5.4 0 1 1-4.7-5.3v3.1a2.3 2.3 0 1 0 1.7 2.2V3Z" fill="currentColor"/></svg>},{name:'Ubicación',href:socialHref(content.locationUrl),icon:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="9" r="2.3" fill="currentColor"/></svg>},{name:'WhatsApp',href:content.whatsapp.replace(/\D/g,'')?wa(content,'Hola, deseo información sobre sus servicios contables.'):'',icon:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l5.3-1.3A9.5 9.5 0 1 0 12 2Zm0 17.2a7.7 7.7 0 0 1-3.9-1.1l-.4-.2-3.1.8.8-3-.2-.4A7.7 7.7 0 1 1 12 19.2Zm4.2-5.8c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-1.4-.7-2.4-1.3-3.3-2.9-.2-.3.2-.4.6-1 .1-.2.1-.4 0-.5l-.7-1.7c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.8.9-1.1 2-.3 3.8 1.5 3.5 4.3 4.8 6.9 5.5.7.2 1.4.2 1.9.1.6-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.2-.2-.4-.3-.7-.4Z" fill="currentColor"/></svg>}].filter(link=>link.href);if(!links.length)return null;return <div className="accounting-social-block"><strong>Nuestras redes:</strong><nav className="accounting-social-links" aria-label="Redes sociales y ubicación">{links.map(link=><a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.name} title={link.name}>{link.icon}</a>)}</nav></div>}
export function LandingView({content,preview=false,adminHref='/estudio-contable/admin'}:{content:AccountingLanding;preview?:boolean;adminHref?:string}){
 const landingRef=useLandingReveal(
  '.accounting-hero>div>span,.accounting-hero h1,.accounting-hero p,.accounting-hero-actions,.accounting-copy>small,.accounting-copy>h2,.accounting-copy>p,.section-heading>small,.section-heading>h2,.section-heading>p,.accounting-pillars article>div,.approach-list article>div,.accounting-services article>div,.reason-grid article>div,.accounting-cta>h2,.accounting-cta>p,.accounting-footer>div,.landing-extra-section>div',
  '.about-block>:is(img,.landing-gallery),.approach-block>:is(img,.landing-gallery),.accounting-why>:is(img,.landing-gallery),.landing-extra-section>.landing-gallery',
  preview,
  content.extraSections.length,
 );
 const catalogUrl=content.showCatalogButton?normalizeCatalogUrl(content.catalogUrl):'';
 const background=(sector:LandingSector,image?:string)=>sectorBackgroundStyle(content.backgrounds[sector],image);
 const appearance=(sector:LandingSector,image?:string)=>{
  const type=landingTextProps(content.textStyles[sector]);
  return {...type,style:{...background(sector,image),...type.style} as CSSProperties};
 };
 const coverText=landingTextProps(content.textStyles.cover) as {style?:CSSProperties};
 const coverGallery=content.backgrounds.cover?.keepImage!==false?content.galleries.cover:undefined;
 const closingGallery=content.backgrounds.closing?.keepImage!==false?content.galleries.closing:undefined;
 const coverOverlay='linear-gradient(90deg,rgba(3,6,12,.98),rgba(8,26,58,.82) 55%,rgba(186,4,17,.24))';
 const closingOverlay='linear-gradient(90deg,rgba(3,6,12,.97),rgba(9,37,82,.78),rgba(173,4,16,.5))';
 const coverBackground=background('cover',coverGallery?.images.length?undefined:content.heroImage)??{backgroundImage:coverGallery?.images.length?coverOverlay:coverOverlay+',url('+JSON.stringify(content.heroImage)+')'};
 const closingAppearance=appearance('closing',closingGallery?.images.length?undefined:content.ctaImage);
 closingAppearance.style.backgroundImage??=closingGallery?.images.length?closingOverlay:closingOverlay+',url('+JSON.stringify(content.ctaImage)+')';
 const typography={'--landing-body-font':landingFonts[content.bodyFont]||landingFonts.outfit,'--landing-heading-font':landingFonts[content.headingFont]||landingFonts.space,'--landing-hero-scale':String(content.heroSize/100),'--landing-heading-scale':String(content.headingSize/100),'--landing-body-scale':String(content.bodySize/100)} as CSSProperties;
 return <main ref={landingRef} style={typography} className={`accounting-landing${preview?' is-preview':''}${content.headerLayout==='logo-first'?' logo-led-header':''}`}>
 <div className="accounting-notice" {...appearance('notice')}><span>{content.topNotice}</span><a href={wa(content,'Hola, deseo recibir información sobre sus servicios contables.')} target="_blank" rel="noreferrer">{content.brochureLabel} <b>→</b></a></div>
 <header className="accounting-nav" {...appearance('header')}><a className={`accounting-brand${content.showBrandName?' accounting-brand-with-name':''}`} href="#inicio"><BrandLogo content={content}/>{content.showBrandName&&<strong className="landing-brand-name">{content.brand}</strong>}</a><nav><a href="#nosotros">Nosotros</a><a href="#servicios">Servicios</a><a href="#beneficios">Beneficios</a><a href="#contacto">Contacto</a></nav><a className="nav-cta" href={wa(content,'Hola, deseo agendar una consulta contable.')} target="_blank" rel="noreferrer">CONSULTA GRATIS</a>{!preview&&<a className="landing-admin-link" href={adminHref}>Administrar</a>}</header>
 <section id="inicio" className="accounting-hero" style={coverBackground}>{Boolean(coverGallery?.images.length)&&<LandingGallery background gallery={coverGallery} original={content.heroImage} overlay={background('cover',content.heroImage)?.backgroundImage?.split(',url(')[0]??coverOverlay}/> }<div className="accounting-hero-copy" {...coverText}><span>{content.heroEyebrow}</span><h1 className={content.heroTextEffect==='dia'?'dia-text-title':''}>{content.heroTitle}</h1><p>{content.heroDescription}</p><div className="accounting-hero-actions"><a href={wa(content,'Hola, deseo agendar una consulta para mi empresa.')} target="_blank" rel="noreferrer">{content.heroButton} <b>→</b></a>{catalogUrl&&<a className="accounting-catalog-link" href={catalogUrl} target={preview?"_blank":undefined} rel={preview?"noreferrer":undefined}>Ver catálogo <b aria-hidden="true">→</b></a>}{preview&&content.showCatalogButton&&!catalogUrl&&<span className="accounting-preview-catalog-draft">Ver catálogo</span>}</div></div><section className="accounting-pillars" {...appearance('highlights')}>{content.pillars.map((item,index)=><article key={index}><i><Icon name={item.icon}/></i><div><b>{item.title}</b><span>{item.description}</span></div></article>)}</section></section>
 <section id="nosotros" className="accounting-split about-block"><div className="accounting-copy" {...appearance('about')}><small>NOSOTROS</small><h2>{content.aboutTitle}</h2><p>{content.aboutText}</p><div className="experience"><strong>{content.experienceValue}</strong><span>{content.experienceLabel}</span></div></div>{content.galleries.about?.images.length?<LandingGallery gallery={content.galleries.about} original={content.aboutImage} alt="Equipo del estudio contable"/>:<img src={content.aboutImage} alt="Equipo del estudio contable" loading="lazy"/>}</section>
 <section className="accounting-split approach-block">{content.galleries.approach?.images.length?<LandingGallery gallery={content.galleries.approach} original={content.approachImage} alt="Asesoría empresarial"/>:<img src={content.approachImage} alt="Asesoría empresarial" loading="lazy"/>}<div className="accounting-copy" {...appearance('approach')}><small>NUESTRA MIRADA</small><h2>{content.approachTitle}</h2><p>{content.approachText}</p><div className="approach-list">{content.approachPoints.map((item,index)=><article key={index}><i><Icon name={item.icon}/></i><div><b>{item.title}</b><span>{item.description}</span></div></article>)}</div></div></section>
 <section id="servicios" className="accounting-services" {...appearance('services')}><div className="section-heading"><small>SERVICIOS</small><h2>{content.servicesTitle}</h2><p>{content.servicesIntro}</p></div><div>{content.services.map((item,index)=><article key={index}><i><Icon name={item.icon}/></i><div><h3>{item.title}</h3><p>{item.description}</p><a href={wa(content,`Hola, deseo información sobre ${item.title}.`)} target="_blank" rel="noreferrer">MÁS INFORMACIÓN <b>→</b></a></div></article>)}</div></section>
 <section id="beneficios" className="accounting-why"><div className="accounting-copy" {...appearance('benefits')}><small>NUESTRO COMPROMISO</small><h2>{content.whyTitle}</h2><p>{content.whyText}</p><div className="reason-grid">{content.reasons.map((item,index)=><article key={index}><i><Icon name={item.icon}/></i><div><b>{item.title}</b><span>{item.description}</span></div></article>)}</div></div>{content.galleries.benefits?.images.length?<LandingGallery gallery={content.galleries.benefits} original={content.whyImage} alt="Consultoría contable personalizada"/>:<img src={content.whyImage} alt="Consultoría contable personalizada" loading="lazy"/>}</section>
 <section className="accounting-cta" {...closingAppearance}>{Boolean(closingGallery?.images.length)&&<LandingGallery background gallery={closingGallery} original={content.ctaImage} overlay={background('closing',content.ctaImage)?.backgroundImage?.split(',url(')[0]??closingOverlay}/>}<h2>{content.ctaTitle}</h2><p>{content.ctaText}</p><a href={wa(content,'Hola, deseo solicitar una asesoría contable.')} target="_blank" rel="noreferrer">{content.ctaButton} <b>→</b></a></section>
 <ExtraLandingSections sections={content.extraSections} preview={preview}/>
 {content.showClientMarquee&&<ClientMarquee logos={content.clientLogos} preview={preview} appearance={appearance('marquee')}/>}
 <footer id="contacto" className="accounting-footer" {...appearance('contact')}><a className="accounting-brand" href="#inicio"><BrandLogo content={content}/></a><div><b>CONTACTO</b><span>{content.address}</span><a href={`tel:${content.phone.replace(/[^\d+]/g,'')}`}>{content.phone}</a><a href={`mailto:${content.email}`}>{content.email}</a><AccountingSocials content={content}/></div><div><b>SERVICIOS</b>{content.services.slice(0,4).map((item,index)=><span key={index}>{item.title}</span>)}</div></footer>
 </main>}

async function optimize(file:File){if(!file.type.startsWith('image/'))return file;try{const bitmap=await createImageBitmap(file);const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d')?.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',.82));return blob?new File([blob],file.name.replace(/\.[^.]+$/,'')+'.webp',{type:'image/webp'}):file}catch{return file}}

function TextField({label,value,onChange,area=false}:{label:string;value:string;onChange:(value:string)=>void;area?:boolean}){return <label><span>{label}</span>{area?<textarea value={value} onChange={e=>onChange(e.target.value)} rows={3}/>:<input value={value} onChange={e=>onChange(e.target.value)}/>}</label>}
function TypographyControls({content,onChange}:{content:AccountingLanding;onChange:(key:'bodyFont'|'headingFont'|'heroSize'|'headingSize'|'bodySize',value:string|number)=>void}){return <section id="edit-typography" className="landing-editor-card"><h2>Tipografía y tamaño</h2><p className="landing-card-help">Personaliza todas las secciones; la vista previa cambia al instante.</p><div className="landing-type-controls"><label><span>Fuente de títulos</span><select value={content.headingFont} onChange={e=>onChange('headingFont',e.target.value)}>{fontOptions.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label><span>Fuente de textos</span><select value={content.bodyFont} onChange={e=>onChange('bodyFont',e.target.value)}>{fontOptions.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>{([['heroSize','Título principal',70,130],['headingSize','Títulos de secciones',75,130],['bodySize','Textos y descripciones',80,130]] as const).map(([key,label,min,max])=><label key={key}><span>{label}: {content[key]}%</span><input type="range" min={min} max={max} step="1" value={content[key]} onChange={e=>onChange(key,Number(e.target.value))}/></label>)}</div></section>}
function SiteQrGenerator(){const [siteUrl,setSiteUrl]=useState(''),[message,setMessage]=useState('');useEffect(()=>{const tenant=location.hostname.endsWith('.sitioweb.shop')&&!location.hostname.startsWith('creador.');setSiteUrl(`${location.origin}${tenant?'/':'/estudio-contable'}`)},[]);const qrUrl=siteUrl?`https://api.qrserver.com/v1/create-qr-code/?size=480x480&margin=16&data=${encodeURIComponent(siteUrl)}`:'';async function download(){if(!qrUrl)return;setMessage('');try{const response=await fetch(qrUrl);if(!response.ok)throw new Error();const objectUrl=URL.createObjectURL(await response.blob()),link=document.createElement('a');link.href=objectUrl;link.download=`qr-${location.hostname}.png`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000)}catch{setMessage('No se pudo descargar el QR. Inténtalo de nuevo.')}}return <section className="landing-editor-card landing-qr-card"><h2>QR de este sitio web</h2><p className="landing-card-help">Dirige al enlace público de este subdominio.</p>{qrUrl&&<div className="landing-qr-layout"><img src={qrUrl} alt={`Código QR para ${siteUrl}`} width="180" height="180"/><div><code>{siteUrl}</code><div className="landing-qr-actions"><button type="button" onClick={()=>void download()}>Descargar QR</button><button type="button" onClick={()=>navigator.clipboard.writeText(siteUrl).then(()=>setMessage('Enlace copiado.')).catch(()=>setMessage('No se pudo copiar el enlace.'))}>Copiar enlace</button></div>{message&&<small role="status">{message}</small>}</div></div>}</section>}
function PhotoField({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){const [busy,setBusy]=useState(false);async function upload(event:ChangeEvent<HTMLInputElement>){const file=event.target.files?.[0];if(!file)return;setBusy(true);try{onChange(await uploadLandingImage('landing-contable',await optimize(file)))}catch{alert('No se pudo cargar la imagen.')}finally{setBusy(false)}}return <label className="landing-photo-field"><span>{label}</span><img src={value} alt="Vista previa"/><input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/><small>{busy?'Optimizando y subiendo…':'JPG, PNG o WebP. Se optimiza automáticamente.'}</small></label>}
function ItemEditor({item,onChange}:{item:LandingItem;onChange:(item:LandingItem)=>void}){return <div className="landing-item-editor"><IconPicker value={item.icon} onChange={icon=>onChange({...item,icon})}/><TextField label="Título" value={item.title} onChange={title=>onChange({...item,title})}/><TextField label="Descripción" value={item.description} area onChange={description=>onChange({...item,description})}/></div>}
function LogoEditor({logos,onChange}:{logos:string[];onChange:(logos:string[])=>void}){const [busy,setBusy]=useState(false);async function upload(event:ChangeEvent<HTMLInputElement>){const files=Array.from(event.target.files||[]).slice(0,20-logos.length);if(!files.length)return;setBusy(true);try{const uploaded:string[]=[];for(const file of files){uploaded.push(await uploadLandingImage('landing-contable',await optimize(file)))}onChange([...logos,...uploaded])}catch{alert('No se pudieron cargar todos los logos.')}finally{setBusy(false);event.target.value=''}}return <div className="client-logo-editor"><label><span>Logos de clientes</span><input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={upload}/><small>{busy?'Optimizando y subiendo…':'Puedes subir hasta 20 logos. La marquesina solo aparece cuando hay logos.'}</small></label><div>{logos.map((logo,index)=><figure key={`${logo}-${index}`}><img src={logo} alt={`Logo ${index+1}`}/><button type="button" onClick={()=>onChange(logos.filter((_,i)=>i!==index))}>Quitar</button></figure>)}</div></div>}
const editorSections=[
 ['notice','Aviso superior','.accounting-notice'],['header','Cabecera','.accounting-nav'],
 ['cover','Portada','#inicio'],['highlights','Destacados de portada','.accounting-pillars'],
 ['about','Nosotros','#nosotros'],['approach','Enfoque','.approach-block'],
 ['services','Servicios','#servicios'],['benefits','Beneficios','#beneficios'],
 ['closing','Cierre','.accounting-cta'],['marquee','Marquesina','.client-marquee'],
 ['contact','Contacto','#contacto'],['catalog','Botón de catálogo','.accounting-hero-actions'],
 ['typography','Tipografía','#inicio'],['socials','Redes sociales','#contacto'],['qr','Código QR','#inicio'],
] as const;

export default function AccountingLandingPage({admin=false,demo=false}:{admin?:boolean;demo?:boolean}){
 const [content,setContent]=useState(defaultAccountingLanding);
 const [ferretera,setFerretera]=useState(false);
 useEffect(()=>setFerretera(!demo&&location.hostname===HARDWARE_GUIDE_HOST),[demo]);
 const [loading,setLoading]=useState(admin),[saving,setSaving]=useState(false),[notice,setNotice]=useState('');
 const [dirty,setDirty]=useState(false),[loadFailed,setLoadFailed]=useState(false);
 const editorRef=useRef<HTMLElement>(null);
 const [sector,chooseSector,focusSector]=useEditorNavigation(editorRef,admin&&!loading);
 const [expanded,setExpanded]=useState(false);
 const previewTarget=sector==='marquee'&&!content.showClientMarquee?'.accounting-cta':editorSections.find(section=>section[0]===sector)?.[2]??(sector?'#'+sector:'#inicio');
 const endpoint=demo?'/api/demo-sites/accounting':'/api/accounting-landing';
 const loginHref=demo?'/login?next=%2Fdemo-sitios%2Fadmin%2Fcontabilidad':'/login?next=%2Festudio-contable%2Fadmin';
 const publicHref=demo?'/demo-sitios?rubro=contable':'/estudio-contable';
 useEffect(()=>{
  let current=true;
  fetch(endpoint,{cache:'no-store'}).then(async response=>{
   if(!current)return;
   if(admin&&response.status===401){location.replace(loginHref);return}
   if(response.ok){const data=await response.json() as {content:unknown};if(current)setContent(normalizeAccountingLanding(data.content))}
   else if(admin){setLoadFailed(true);setNotice('No se pudo cargar el sitio. Recarga la página.');}
  }).catch(()=>{if(current&&admin){setLoadFailed(true);setNotice('No se pudo cargar el sitio. Recarga la página.');}}).finally(()=>{if(current)setLoading(false)});
  return()=>{current=false};
 },[admin,endpoint,loginHref]);
 if(ferretera){
   if(loading)return <main>Cargando Guía Ferretera…</main>;
   if(admin&&loadFailed)return <main>No se pudo cargar el editor. Vuelve a iniciar sesión.</main>;
   return <GuiaFerretera admin={admin} base={content} key={content.brochureLabel+'|'+content.brand}/>;
 }
 if(!admin)return <LandingView content={content}/>;
 const set=<K extends keyof AccountingLanding>(key:K,value:AccountingLanding[K])=>{setDirty(true);setContent(current=>({...current,[key]:value}));};const setItem=(key:'pillars'|'approachPoints'|'services'|'reasons',index:number,item:LandingItem)=>set(key,content[key].map((current,i)=>i===index?item:current) as AccountingLanding[typeof key]);async function save(){
  if(content.showCatalogButton&&!normalizeCatalogUrl(content.catalogUrl)){
   setNotice('Ingresa un enlace válido para mostrar el botón Ver catálogo.');
   chooseSector('catalog');requestAnimationFrame(()=>document.getElementById('landing-catalog-url')?.focus());
   return;
  }
  setSaving(true);setNotice('');
  try{
   const response=await fetch(endpoint,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({content})});
   if(response.status===401){location.replace(loginHref);return}
   setNotice(response.ok?'Cambios publicados correctamente.':'No se pudo guardar. Intenta nuevamente.');
   if(response.ok)setDirty(false);
  }catch{
   setNotice('No se pudo guardar. Intenta nuevamente.');
  }finally{
   setSaving(false);
  }
 }
 if(loading)return <main className="landing-admin-loading">Abriendo editor…</main>;
 const background=(id:LandingSector,overImage=false)=> <BackgroundControls value={content.backgrounds[id]} overImage={overImage} onChange={value=>{
  setDirty(true);
  setContent(current=>{
   const backgrounds={...current.backgrounds};
   if(value)backgrounds[id]=value;else delete backgrounds[id];
   return {...current,backgrounds};
  });
 }}/>;
 const uploadFile=async(file:File)=>uploadLandingImage('landing-contable',await optimize(file));
 const styleEditor=(id:LandingSector)=><TextStyleControls value={content.textStyles[id]} onChange={style=>{
  setDirty(true);
  setContent(current=>({...current,textStyles:{...current.textStyles,[id]:style},showBrandName:current.showBrandName||(id==='header'&&Boolean(style.headingFont||style.headingColor))}));
 }}/>;
 const galleryEditor=(id:GallerySector,original:string)=><GalleryEditor value={content.galleries[id]} original={original} upload={uploadFile} onChange={gallery=>set('galleries',{...content.galleries,[id]:gallery})}/>;
 const addSection=(kind:SectionKind)=>{
  if(content.extraSections.length>=12)return;
  const id='extra-'+crypto.randomUUID();
  set('extraSections',[...content.extraSections,{id,title:'',text:'',image:'',kind,entries:kind==='faq'||kind==='stats'||kind==='testimonials'?[{title:'',text:''}]:[],cards:kind==='icons'?[{icon:'check',title:'',text:''}]:[]}]);
  chooseSector(id);
 };
 const menuSections=editorSections.filter(([id])=>id!=='qr'||!demo);
 const menuButton=([id,label]:typeof editorSections[number])=><button key={id} type="button" aria-pressed={sector===id} onClick={()=>chooseSector(id)}>{label}</button>;
 const canLeave=()=>!dirty||window.confirm('Hay cambios sin guardar. ¿Quieres salir del editor de este demo?');
 return <main className="landing-admin landing-sector-editor landing-studio">
  <aside>
   <a className="accounting-brand" href={publicHref}><BrandLogo content={content}/></a>
   {demo&&<DemoEditorPicker selected="contable" onLeave={canLeave}/>}
   <nav className="landing-sector-menu landing-studio-sectors" aria-label="Secciones de la landing">
    {menuSections.slice(0,9).map(menuButton)}
    <ExtraSectionsMenu items={content.extraSections} selected={sector} onSelect={chooseSector} onAdd={addSection}/>
    {menuSections.slice(9).map(menuButton)}
   </nav>
   <a className="view-landing" href={publicHref} target="_blank" rel="noreferrer">Ver sitio ↗</a>
  </aside>
  <section ref={editorRef} className="landing-editor landing-studio-form" onFocusCapture={focusSector}>
   <header><div><h1>Editor del sitio web</h1></div><button onClick={save} disabled={saving||loadFailed}>{saving?'Guardando…':'Guardar y publicar'}</button></header>
   {notice&&<div className="landing-save-notice" role="status">{notice}</div>}
   <button type="button" className="landing-preview-open" onClick={()=>setExpanded(true)}>Ver vista previa</button>
   <section data-editor-sector="notice" id="edit-notice" className="landing-editor-card"><h2>Aviso superior</h2>{styleEditor('notice')}{background('notice')}<div className="landing-fields"><TextField label="Aviso superior" value={content.topNotice} onChange={v=>set('topNotice',v)}/><TextField label="Texto del botón superior" value={content.brochureLabel} onChange={v=>set('brochureLabel',v)}/></div></section>
   <section data-editor-sector="header" id="edit-header" className="landing-editor-card"><h2>Cabecera</h2>{styleEditor('header')}{background('header')}<label className="header-layout-control"><span>Diseño de la cabecera</span><select value={content.headerLayout} onChange={e=>set('headerLayout',e.target.value==='logo-first'?'logo-first':'compact')}><option value="compact">Actual: logo y secciones en una fila</option><option value="logo-first">Logo grande arriba, secciones debajo</option></select></label><div className="landing-fields"><TextField label="Nombre del estudio" value={content.brand} onChange={v=>set('brand',v)}/><PhotoField label="Subir logo de la empresa" value={content.logoImage} onChange={logoImage=>{setDirty(true);setContent(current=>({...current,logoImage,showBrandName:true}))}}/><label className="landing-section-toggle"><span><b>Mostrar nombre junto al logo</b></span><input type="checkbox" checked={content.showBrandName} onChange={event=>set('showBrandName',event.target.checked)}/></label><TextField label="WhatsApp" value={content.whatsapp} onChange={v=>set('whatsapp',v)}/></div></section>
   <section data-editor-sector="cover" id="edit-cover" className="landing-editor-card"><h2>Portada</h2>{styleEditor('cover')}{background('cover',true)}<div className="landing-fields"><TextField label="Etiqueta de portada" value={content.heroEyebrow} onChange={v=>set('heroEyebrow',v)}/><TextField label="Título principal" value={content.heroTitle} area onChange={v=>set('heroTitle',v)}/><label><span>Efecto del título</span><select value={content.heroTextEffect} onChange={e=>set('heroTextEffect',e.target.value==='dia'?'dia':'classic')}><option value="classic">Clásico blanco</option><option value="dia">Dia Reveal degradado</option></select></label><TextField label="Descripción principal" value={content.heroDescription} area onChange={v=>set('heroDescription',v)}/><TextField label="Texto del botón" value={content.heroButton} onChange={v=>set('heroButton',v)}/><PhotoField label="Foto de portada" value={content.heroImage} onChange={v=>set('heroImage',v)}/></div>{galleryEditor('cover',content.heroImage)}</section>
   <section data-editor-sector="highlights" id="edit-highlights" className="landing-editor-card"><h2>Destacados de portada</h2>{styleEditor('highlights')}{background('highlights')}<div className="landing-items">{content.pillars.map((item,index)=><ItemEditor key={index} item={item} onChange={v=>setItem('pillars',index,v)}/>)}</div></section>
   <section data-editor-sector="about" id="edit-about" className="landing-editor-card"><h2>Nosotros</h2>{styleEditor('about')}{background('about')}<div className="landing-fields"><TextField label="Título de nosotros" value={content.aboutTitle} onChange={v=>set('aboutTitle',v)}/><TextField label="Texto de nosotros" value={content.aboutText} area onChange={v=>set('aboutText',v)}/><TextField label="Años / cifra" value={content.experienceValue} onChange={v=>set('experienceValue',v)}/><TextField label="Texto de experiencia" value={content.experienceLabel} onChange={v=>set('experienceLabel',v)}/><PhotoField label="Foto de equipo" value={content.aboutImage} onChange={v=>set('aboutImage',v)}/></div>{galleryEditor('about',content.aboutImage)}</section>
   <section data-editor-sector="approach" id="edit-approach" className="landing-editor-card"><h2>Enfoque</h2>{styleEditor('approach')}{background('approach')}<div className="landing-fields"><TextField label="Título del enfoque" value={content.approachTitle} onChange={v=>set('approachTitle',v)}/><TextField label="Texto del enfoque" value={content.approachText} area onChange={v=>set('approachText',v)}/><PhotoField label="Foto del enfoque" value={content.approachImage} onChange={v=>set('approachImage',v)}/></div><div className="landing-items">{content.approachPoints.map((item,index)=><ItemEditor key={index} item={item} onChange={v=>setItem('approachPoints',index,v)}/>)}</div>{galleryEditor('approach',content.approachImage)}</section>
   <section data-editor-sector="services" id="edit-services" className="landing-editor-card">{background('services')}<h2>Servicios</h2>{styleEditor('services')}<div className="landing-fields"><TextField label="Título" value={content.servicesTitle} onChange={v=>set('servicesTitle',v)}/><TextField label="Introducción" value={content.servicesIntro} area onChange={v=>set('servicesIntro',v)}/></div><div className="landing-items service-editors">{content.services.map((item,index)=><ItemEditor key={index} item={item} onChange={v=>setItem('services',index,v)}/>)}</div></section>
   <section data-editor-sector="benefits" id="edit-benefits" className="landing-editor-card"><h2>Beneficios</h2>{styleEditor('benefits')}{background('benefits')}<div className="landing-fields"><TextField label="Título de beneficios" value={content.whyTitle} onChange={v=>set('whyTitle',v)}/><TextField label="Texto de beneficios" value={content.whyText} area onChange={v=>set('whyText',v)}/><PhotoField label="Foto de beneficios" value={content.whyImage} onChange={v=>set('whyImage',v)}/></div><div className="landing-items">{content.reasons.map((item,index)=><ItemEditor key={index} item={item} onChange={v=>setItem('reasons',index,v)}/>)}</div>{galleryEditor('benefits',content.whyImage)}</section>
   <section data-editor-sector="closing" id="edit-closing" className="landing-editor-card"><h2>Cierre</h2>{styleEditor('closing')}{background('closing',true)}<div className="landing-fields"><TextField label="Título final" value={content.ctaTitle} onChange={v=>set('ctaTitle',v)}/><TextField label="Texto final" value={content.ctaText} area onChange={v=>set('ctaText',v)}/><TextField label="Botón final" value={content.ctaButton} onChange={v=>set('ctaButton',v)}/><PhotoField label="Foto del cierre" value={content.ctaImage} onChange={v=>set('ctaImage',v)}/></div>{galleryEditor('closing',content.ctaImage)}</section>
   {content.extraSections.map(item=><section className="landing-editor-card" data-editor-sector={item.id} key={item.id}><ExtraSectionEditor item={item} items={content.extraSections} onChange={items=>set('extraSections',items)} onRemove={()=>chooseSector('closing')} uploadFile={uploadFile} uploadImage={onChange=><PhotoField label="Imagen de la sección" value={item.image} onChange={onChange}/>} /></section>)}
   <section data-editor-sector="marquee" id="edit-logos" className="landing-editor-card">{background('marquee')}<h2>Logos de clientes</h2>{styleEditor('marquee')}<label className="landing-section-toggle"><span><b>Mostrar logos de clientes</b><small>Activa o desactiva toda esta sección en la landing.</small></span><input type="checkbox" checked={content.showClientMarquee} onChange={e=>{set('showClientMarquee',e.target.checked)}}/></label><p className="landing-card-help">Los logos se muestran sin tarjetas de fondo, en una marquesina continua antes del pie de página.</p><LogoEditor logos={content.clientLogos} onChange={v=>set('clientLogos',v)}/></section>
   <section data-editor-sector="contact" id="edit-contact" className="landing-editor-card">{background('contact')}<h2>Contacto</h2>{styleEditor('contact')}<div className="landing-fields"><TextField label="Dirección" value={content.address} onChange={v=>set('address',v)}/><TextField label="Teléfono" value={content.phone} onChange={v=>set('phone',v)}/><TextField label="Correo" value={content.email} onChange={v=>set('email',v)}/></div></section>
   <section data-editor-sector="catalog" id="edit-catalog" className="landing-editor-card">
  <h2>Botón de catálogo</h2>
  <label className="landing-section-toggle">
   <span><b>Mostrar botón «Ver catálogo»</b><small>Aparece en la portada de tu sitio web.</small></span>
   <input type="checkbox" checked={content.showCatalogButton} onChange={event=>set('showCatalogButton',event.target.checked)}/>
  </label>
  <div className="landing-fields">
   <label htmlFor="landing-catalog-url">
    <span>Enlace del catálogo</span>
    <input id="landing-catalog-url" type="text" inputMode="url" autoComplete="url" maxLength={2000} placeholder="https://tunegocio.micatálogo.shop" value={content.catalogUrl} onChange={event=>set('catalogUrl',event.target.value)}/>
   </label>
  </div>
  <div className="landing-catalog-preview-link"><button type="button" className="landing-quiet-button" onClick={()=>{chooseSector('catalog');setExpanded(true)}}>Ver en la vista previa</button></div>
 </section>
   <div data-editor-sector="typography"><TypographyControls content={content} onChange={(key,value)=>set(key,value as never)}/></div>
   <section data-editor-sector="socials" id="edit-socials" className="landing-editor-card"><h2>Redes sociales</h2><p className="landing-card-help">Completa los enlaces para mostrar los botones al final de la landing. WhatsApp usa el número de “Marca y portada”.</p><div className="landing-fields"><TextField label="Instagram" value={content.instagram} onChange={v=>set('instagram',v)}/><TextField label="Facebook" value={content.facebook} onChange={v=>set('facebook',v)}/><TextField label="TikTok" value={content.tiktokUrl} onChange={v=>set('tiktokUrl',v)}/><TextField label="Enlace de ubicación" value={content.locationUrl} onChange={v=>set('locationUrl',v)}/></div></section>
   {!demo&&<div data-editor-sector="qr"><SiteQrGenerator/></div>}
 </section><LandingPreview target={previewTarget} publicHref={publicHref} expanded={expanded} onExpand={setExpanded} siteKey={endpoint}><LandingView content={content} preview/></LandingPreview></main>}
