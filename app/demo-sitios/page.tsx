'use client';

import {useEffect,useState} from 'react';
import type {CSSProperties} from 'react';
import {accountingDemoId,accountingDemoLabel,defaultDemoSites,normalizeDemoSites,type DemoSite} from '@/lib/demo-sites';
import {normalizeAccountingLanding,normalizeCatalogUrl} from '@/lib/accounting-landing';
import forchLau from '@/lib/forch-lau-demo.json';
import {LandingView} from '../estudio-contable/accounting-landing';
import {Icon} from '../landing-icons';
import {LandingGallery} from '../landing-gallery';
import {ClientMarquee,ExtraLandingSections,useLandingReveal} from '../landing-effects';
import {landingIconKey,landingTextProps,sectorBackgroundStyle,type LandingSector} from '@/lib/landing-backgrounds';
import '../estudio-contable/accounting.css';
import './demo-sites.css';
import './business-demos.css';

export function BusinessDemoView({demo,preview=false}:{demo:DemoSite;preview?:boolean}){
 const landingRef=useLandingReveal<HTMLDivElement>(
  '.business-hero-copy>small,.business-hero-copy>h1,.business-hero-copy>p,.business-actions,.business-pillars article,.business-about>div,.business-process>div,.business-services>header,.business-card-grid article,.business-benefits>header,.business-benefits article,.business-closing>div,.business-footer>div,.landing-extra-section>div',
  '.business-hero>:is(img,.landing-gallery:not(.landing-gallery-background)),.business-about>:is(img,.landing-gallery),.business-process>:is(img,.landing-gallery),.business-benefits>:is(img,.landing-gallery),.business-closing>img,.landing-extra-section>.landing-gallery',
  preview,
  demo.extraSections.length,
 );
 const message=(text:string)=>`https://wa.me/${demo.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(text)}`;
 const contact=message(`Hola, me gustaría recibir más información sobre ${demo.brand}.`);
 const catalogUrl=demo.showCatalogButton?normalizeCatalogUrl(demo.catalogUrl):'';
 const background=(sector:LandingSector,image?:string)=>sectorBackgroundStyle(demo.backgrounds[sector],image);
 const appearance=(sector:LandingSector,image?:string)=>{
  const type=landingTextProps(demo.textStyles[sector]);
  return {...type,style:{...background(sector,image),...type.style} as CSSProperties};
 };
 const theme={'--accent':demo.accent,'--dark':demo.dark} as CSSProperties;
 const brand=<>{demo.logoImage?<img className="company-logo" src={demo.logoImage} alt=""/>:<i aria-hidden="true">{demo.brand.slice(0,1)}</i>}<span><strong className="landing-brand-name">{demo.brand}</strong><small>{demo.brandLine}</small></span></>;
 const heroType=landingTextProps(demo.textStyles.cover) as {style?:CSSProperties};
 const backgroundCover=demo.id==='inmobiliaria';
 const coverGallery=!backgroundCover||demo.backgrounds.cover?.keepImage!==false?demo.galleries.cover:undefined;
 const closingGallery=demo.backgrounds.closing?.keepImage!==false?demo.galleries.closing:undefined;
 const coverOverlay=background('cover',demo.image)?.backgroundImage?.split(',url(')[0]||'linear-gradient(90deg,#101e1bef,#162f2860)';
 const closingOverlay=background('closing',demo.closingImage)?.backgroundImage?.split(',url(')[0]||'linear-gradient(90deg,var(--dark),color-mix(in srgb,var(--dark),transparent 20%))';
 const copy=<div className="business-hero-copy" {...heroType}>
  <small>{demo.tag}</small><h1>{demo.title}</h1><p>{demo.copy}</p>
  <div className="business-actions"><a href="#servicios">{demo.cta} <b aria-hidden="true">→</b></a><a href={contact} className="business-secondary" target="_blank" rel="noreferrer">{demo.contactCta}</a>
   {catalogUrl&&<a href={catalogUrl} className="business-secondary" target={preview?'_blank':undefined} rel={preview?'noreferrer':undefined}>Ver catálogo</a>}
   {preview&&demo.showCatalogButton&&!catalogUrl&&<span className="business-secondary">Ver catálogo</span>}
  </div>
 </div>;
 return <div ref={landingRef} className={`business-demo portfolio-demo portfolio-${demo.id}${preview?' is-preview':''}`} style={theme}>
  <header className="company-nav" {...appearance('header')}>
   <a className="company-brand" href="#inicio">{brand}</a>
   <nav aria-label="Secciones del sitio"><a href="#servicios">{demo.sectionTitle}</a><a href="#nosotros">Nosotros</a><a href="#contacto">Contacto</a></nav>
   <a className="company-cta" href={contact} target="_blank" rel="noreferrer">{demo.contactCta}</a>
  </header>
  <section id="inicio" className={`business-hero${demo.backgrounds.cover&&demo.id==='inmobiliaria'?' business-hero-custom':''}`} style={background('cover',backgroundCover&&!coverGallery?.images.length?demo.image:undefined)}>
   {copy}
   {coverGallery?.images.length?<LandingGallery gallery={coverGallery} original={demo.image} className="business-hero-gallery" background={backgroundCover} overlay={backgroundCover?coverOverlay:undefined}/>:(demo.id!=='inmobiliaria'||!demo.backgrounds.cover)&&<img src={demo.image} alt="" fetchPriority={preview?'auto':'high'}/>}
   <section className="business-pillars" {...appearance('highlights')} aria-label="Información destacada">
    {demo.pillars.map(([title,description],index)=><article key={index}><h2>{title}</h2><p>{description}</p></article>)}
   </section>
  </section>
  <section id="nosotros" className="business-about" {...appearance('about')}>
   {demo.galleries.about?.images.length?<LandingGallery gallery={demo.galleries.about} original={demo.aboutImage}/>: <img src={demo.aboutImage} alt="" loading="lazy"/>}
   <div><h2>{demo.aboutTitle}</h2><p>{demo.about}</p><a href={contact} target="_blank" rel="noreferrer">{demo.contactCta} <b aria-hidden="true">→</b></a></div>
  </section>
  <section id="proceso" className="business-process" {...appearance('approach')}>
   <div>
    <h2>{demo.processTitle}</h2>
    <ol>{demo.steps.filter(step=>step.trim()).map((step,index)=><li key={index}>{step}</li>)}</ol>
   </div>
   {demo.galleries.approach?.images.length?<LandingGallery gallery={demo.galleries.approach} original={demo.processImage}/>: <img src={demo.processImage} alt="" loading="lazy"/>}
  </section>
  <section id="servicios" className="business-services" {...appearance('services')}>
   <header><h2>{demo.sectionTitle}</h2><p>{demo.sectionIntro}</p></header>
   <div className="business-card-grid">
    {demo.cards.map(([icon,title,description],index)=><article key={index}>
     {icon&&<i aria-hidden="true">{landingIconKey(icon)?<Icon name={icon}/>:icon}</i>}<h3>{title}</h3><p>{description}</p>
     <a href={message(`Hola, quisiera consultar por ${title}.`)} target="_blank" rel="noreferrer">{demo.actionLabel} <b aria-hidden="true">→</b></a>
    </article>)}
   </div>
  </section>
  <section id="beneficios" className="business-benefits" {...appearance('benefits')}>
   <header><h2>{demo.whyTitle}</h2><p>{demo.whyIntro}</p></header>
   <div className="business-reasons">
    {demo.reasons.map(([title,description],index)=><article key={index}><h3>{title}</h3><p>{description}</p></article>)}
   </div>
   {demo.galleries.benefits?.images.length?<LandingGallery gallery={demo.galleries.benefits} original={demo.whyImage}/>: <img src={demo.whyImage} alt="" loading="lazy"/>}
  </section>
  <section className={`business-closing${demo.backgrounds.closing?' business-closing-custom':''}`} {...appearance('closing',closingGallery?.images.length?undefined:demo.closingImage)}>
   {closingGallery?.images.length?<LandingGallery gallery={closingGallery} original={demo.closingImage} background overlay={closingOverlay}/>:!demo.backgrounds.closing&&<img src={demo.closingImage} alt="" loading="lazy"/>}
   <div><h2>{demo.closingTitle}</h2><p>{demo.closingCopy}</p><a href={contact} target="_blank" rel="noreferrer">{demo.contactCta} <b aria-hidden="true">→</b></a></div>
  </section>
  <ExtraLandingSections sections={demo.extraSections} preview={preview}/>
  {demo.showClientMarquee&&<ClientMarquee logos={demo.clientLogos} names={demo.clients} title={demo.marqueeTitle} preview={preview} appearance={appearance('marquee')}/>}
  <footer id="contacto" className="business-footer" {...appearance('contact')}><a className="company-brand" href="#inicio">{brand}</a>
   <div><strong>Contacto</strong><span>{demo.address}</span>{demo.phone&&<a href={`tel:${demo.phone.replace(/[^\d+]/g,'')}`}>{demo.phone}</a>}{demo.email&&<a href={`mailto:${demo.email}`}>{demo.email}</a>}</div>
   <div><strong>Enlaces</strong><a href="#servicios">{demo.sectionTitle}</a><a href={contact} target="_blank" rel="noreferrer">WhatsApp</a></div>
  </footer>
 </div>;
}

export default function DemoSitios(){
 const [content,setContent]=useState(defaultDemoSites);
 const [accounting,setAccounting]=useState(()=>normalizeAccountingLanding(forchLau));
 const [active,setActive]=useState(accountingDemoId);
 const options=[{id:accountingDemoId,label:accountingDemoLabel},...content.demos];
 const demo=content.demos.find(item=>item.id===active)||content.demos[0];
 const isAccounting=active===accountingDemoId;
 useEffect(()=>{
  const update=()=>{
   const rubro=new URLSearchParams(location.search).get('rubro');
   setActive(rubro&&defaultDemoSites.demos.some(demo=>demo.id===rubro)?rubro:accountingDemoId);
  };
  update();
  window.addEventListener('popstate',update);
  fetch('/api/demo-sites',{cache:'no-store'}).then(async response=>{
   if(response.ok)setContent(normalizeDemoSites((await response.json() as {content:unknown}).content));
  }).catch(()=>{});
  return()=>window.removeEventListener('popstate',update);
 },[]);
 useEffect(()=>{
  if(!isAccounting)return;
  let current=true;
  fetch('/api/demo-sites/accounting',{cache:'no-store'}).then(async response=>{
   if(response.ok){
    const data=await response.json() as {content:unknown};
    if(current)setAccounting(normalizeAccountingLanding(data.content));
   }
  }).catch(()=>{});
  return()=>{current=false};
 },[isAccounting]);
 function choose(id:string){
  const url=new URL(location.href);
  if(id===active)return;
  url.searchParams.set('rubro',id);
  url.hash='';
  history.pushState(null,'',url);
  setActive(id);
  window.scrollTo({top:0,behavior:'instant'});
 }
 const adminHref=isAccounting?'/demo-sitios/admin/contabilidad':`/demo-sitios/admin?rubro=${demo.id}`;
 const activeId=isAccounting?accountingDemoId:demo.id;
 return <main className="demo-showcase" style={{'--accent':isAccounting?'#a7c7ff':demo.accent,'--dark':'#101c2b'} as CSSProperties}>
  <nav className="demo-rubros" aria-label="Cambiar demo">
   <a className="demo-platform" href="https://sitioweb.shop"><i>S</i><b>SITIOWEB.SHOP</b></a>
   <div>{options.map(item=><button key={item.id} className={item.id===activeId?'active':''} aria-pressed={item.id===activeId} onClick={()=>choose(item.id)}>{item.label}</button>)}</div>
   <label><span>Cambiar rubro</span><select value={activeId} onChange={event=>choose(event.currentTarget.value)}>{options.map(item=><option value={item.id} key={item.id}>{item.label}</option>)}</select></label>
   <a className="demo-admin" href={adminHref}>Administrar</a>
  </nav>
  {isAccounting
   ? <div className="demo-accounting" key={accountingDemoId}><LandingView content={accounting} adminHref={adminHref}/></div>
   : <BusinessDemoView key={demo.id} demo={demo}/>}
 </main>;
}
