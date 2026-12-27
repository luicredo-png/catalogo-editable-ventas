'use client';

import {useEffect,useState} from 'react';
import type {CSSProperties} from 'react';
import {accountingDemoId,accountingDemoLabel,defaultDemoSites,normalizeDemoSites,type DemoSite} from '@/lib/demo-sites';
import {normalizeAccountingLanding,normalizeCatalogUrl} from '@/lib/accounting-landing';
import forchLau from '@/lib/forch-lau-demo.json';
import {LandingView} from '../estudio-contable/accounting-landing';
import '../estudio-contable/accounting.css';
import './demo-sites.css';
import './business-demos.css';

export function BusinessDemoView({demo,preview=false}:{demo:DemoSite;preview?:boolean}){
 const message=(text:string)=>`https://wa.me/${demo.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(text)}`;
 const contact=message(`Hola, me gustaría recibir más información sobre ${demo.brand}.`);
 const catalogUrl=demo.showCatalogButton?normalizeCatalogUrl(demo.catalogUrl):'';
 const theme={'--accent':demo.accent,'--dark':demo.dark} as CSSProperties;
 const brand=<><i>{demo.brand.slice(0,1)}</i><span><strong>{demo.brand}</strong><small>{demo.brandLine}</small></span></>;
 const copy=<div className="business-hero-copy">
  <small>{demo.tag}</small><h1>{demo.title}</h1><p>{demo.copy}</p>
  <div className="business-actions"><a href="#servicios">{demo.cta} <b aria-hidden="true">→</b></a><a href={contact} className="business-secondary" target="_blank" rel="noreferrer">{demo.contactCta}</a>
   {catalogUrl&&<a href={catalogUrl} className="business-secondary" target={preview?'_blank':undefined} rel={preview?'noreferrer':undefined}>Ver catálogo</a>}
   {preview&&demo.showCatalogButton&&!catalogUrl&&<span className="business-secondary">Ver catálogo</span>}
  </div>
 </div>;
 return <div className={`business-demo portfolio-demo portfolio-${demo.id}${preview?' is-preview':''}`} style={theme}>
  <header className="company-nav">
   <a className="company-brand" href="#inicio">{brand}</a>
   <nav aria-label="Secciones del sitio"><a href="#servicios">{demo.sectionTitle}</a><a href="#nosotros">Nosotros</a><a href="#contacto">Contacto</a></nav>
   <a className="company-cta" href={contact} target="_blank" rel="noreferrer">{demo.contactCta}</a>
  </header>
  <section id="inicio" className="business-hero">
   {copy}
   <img src={demo.image} alt="" fetchPriority={preview?'auto':'high'}/>
  </section>
  <section id="servicios" className="business-services">
   <header><h2>{demo.sectionTitle}</h2><p>{demo.sectionIntro}</p></header>
   <div className="business-card-grid">
    {demo.cards.map(([icon,title,description],index)=><article key={index}>
     {icon&&<i aria-hidden="true">{icon}</i>}<h3>{title}</h3><p>{description}</p>
     <a href={message(`Hola, quisiera consultar por ${title}.`)} target="_blank" rel="noreferrer">{demo.actionLabel} <b aria-hidden="true">→</b></a>
    </article>)}
   </div>
  </section>
  <section id="nosotros" className="business-about">
   <img src={demo.aboutImage} alt="" loading="lazy"/>
   <div><h2>{demo.aboutTitle}</h2><p>{demo.about}</p><a href={contact} target="_blank" rel="noreferrer">{demo.contactCta} <b aria-hidden="true">→</b></a></div>
  </section>
  <section className="business-process">
   <h2>{demo.processTitle}</h2>
   <ol>{demo.steps.filter(step=>step.trim()).map((step,index)=><li key={index}>{step}</li>)}</ol>
  </section>
  {demo.clients.some(Boolean)&&<section className="demo-client-marquee" aria-label="Empresas y aliados">
   <p>Empresas y aliados</p><div><div>{[...demo.clients,...demo.clients].filter(Boolean).map((client,index)=><span key={index}>{client}</span>)}</div></div>
  </section>}
  <section className="business-closing"><div><h2>{demo.closingTitle}</h2><p>{demo.closingCopy}</p></div><a href={contact} target="_blank" rel="noreferrer">{demo.contactCta} <b aria-hidden="true">→</b></a></section>
  <footer id="contacto" className="business-footer"><a className="company-brand" href="#inicio">{brand}</a>
   <div><strong>Contacto</strong><span>{demo.address}</span>{demo.phone&&<a href={`tel:${demo.phone.replace(/[^\d+]/g,'')}`}>{demo.phone}</a>}{demo.email&&<a href={`mailto:${demo.email}`}>{demo.email}</a>}</div>
   <div><strong>Enlaces</strong><a href="#servicios">{demo.sectionTitle}</a><a href={contact} target="_blank" rel="noreferrer">WhatsApp</a></div>
  </footer>
 </div>;
}

export default function DemoSitios(){
 const [content,setContent]=useState(defaultDemoSites);
 const [accounting,setAccounting]=useState(()=>normalizeAccountingLanding(forchLau));
 const [active,setActive]=useState(defaultDemoSites.demos[0].id);
 const options=[...content.demos,{id:accountingDemoId,label:accountingDemoLabel}];
 const demo=content.demos.find(item=>item.id===active)||content.demos[0];
 const isAccounting=active===accountingDemoId;
 useEffect(()=>{
  const update=()=>setActive(new URLSearchParams(location.search).get('rubro')||defaultDemoSites.demos[0].id);
  update();
  window.addEventListener('popstate',update);
  fetch('/api/demo-sites',{cache:'no-store'}).then(async response=>{
   if(response.ok)setContent(normalizeDemoSites((await response.json()).content));
  }).catch(()=>{});
  return()=>window.removeEventListener('popstate',update);
 },[]);
 useEffect(()=>{
  if(!isAccounting)return;
  let current=true;
  fetch('/api/demo-sites/accounting',{cache:'no-store'}).then(async response=>{
   if(response.ok){
    const data=await response.json();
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
