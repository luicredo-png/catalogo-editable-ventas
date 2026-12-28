'use client';

import {useEffect,useRef,type CSSProperties} from 'react';
import {Icon} from './landing-icons';
import {LandingGallery} from './landing-gallery';
import {landingButtonUrl,landingTextProps,sectorBackgroundStyle,type ExtraLandingSection} from '@/lib/landing-backgrounds';
import './landing-extra.css';

export function useLandingReveal<T extends HTMLElement=HTMLElement>(textSelector:string,imageSelector:string,preview=false,extraCount=0){
 const rootRef=useRef<T>(null);
 useEffect(()=>{
  const root=rootRef.current;
  if(!root||preview||!('IntersectionObserver' in window))return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches)return;
  const text=[...root.querySelectorAll<HTMLElement>(textSelector)];
  const images=[...root.querySelectorAll<HTMLElement>(imageSelector)];
  const reveal=(element:Element)=>element.classList.add(element.classList.contains('image-reveal')?'image-revealed':'text-revealed');
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    reveal(entry.target);
    observer.unobserve(entry.target);
   }
  },{threshold:.08,rootMargin:'0px 0px -24px 0px'});
  text.forEach(element=>{
   const siblings=text.filter(item=>item.parentElement===element.parentElement);
   const delay=Math.min(siblings.indexOf(element),3)*140+(element.closest('#inicio')?220:0);
   element.style.setProperty('--reveal-delay',`${delay}ms`);
   element.classList.add('text-reveal');
   observer.observe(element);
  });
  images.forEach(image=>{image.classList.add('image-reveal');observer.observe(image)});
  const showAll=()=>{if(motion.matches){observer.disconnect();[...text,...images].forEach(reveal)}};
  motion.addEventListener('change',showAll);
  return()=>{
   observer.disconnect();
   motion.removeEventListener('change',showAll);
   for(const element of [...text,...images]){
    element.classList.remove('text-reveal','text-revealed','image-reveal','image-revealed');
    element.style.removeProperty('--reveal-delay');
   }
  };
 },[textSelector,imageSelector,preview,extraCount]);
 return rootRef;
}

export function ClientMarquee({logos,names=[],preview=false,title='EMPRESAS QUE CONFÍAN EN NOSOTROS',appearance}:{
 logos:string[];names?:string[];preview?:boolean;title?:string;appearance?:{style?:CSSProperties};
}){
 const items=[
  ...logos.filter(Boolean).map((src,index)=>({src,label:`Logo de cliente ${index+1}`})),
  ...names.filter(name=>name.trim()).map(label=>({src:'',label})),
 ];
 if(!items.length)return preview?<section className="client-marquee client-marquee-empty" {...appearance}><p>{title}</p><div><b>La marquesina aparecerá aquí</b><span>Agrega logos desde la sección «Marquesina».</span></div></section>:null;
 const repeated=Array.from({length:Math.max(6,items.length)},(_,index)=>items[index%items.length]);
 return <section className="client-marquee" aria-label={title} {...appearance}>
  <p>{title}</p>
  <div className="client-marquee-track">
   {[0,1].map(copy=><div key={copy} aria-hidden={copy===1}>
    {repeated.map(({src,label},index)=><span key={index} aria-hidden={index>=items.length||undefined}>
     {src?<img src={src} alt={copy?'':label}/>:<b className="client-marquee-name">{label}</b>}
    </span>)}
   </div>)}
  </div>
 </section>;
}

export function ExtraLandingSections({sections,preview=false}:{sections:ExtraLandingSection[];preview?:boolean}){
 return <>{sections.map(({id,title,text,image,background,kind='split',gallery,cards=[],entries=[],buttonLabel,buttonUrl,textStyle})=>{
  const photos=(kind==='split'||kind==='gallery')&&(gallery?.images.length||(kind==='split'&&image));
  const href=kind==='cta'?landingButtonUrl(buttonUrl):'';
  const rows=(kind==='faq'||kind==='stats'||kind==='testimonials')?entries.filter(entry=>entry.title.trim()||entry.text.trim()):[];
  const visibleCards=kind==='icons'?cards.filter(card=>preview||card.title.trim()||card.text.trim()):[];
  if(!preview&&!title.trim()&&!text.trim()&&!photos&&!rows.length&&!visibleCards.length&&!(href&&buttonLabel))return null;
  const type=landingTextProps(textStyle);
  return <section id={id} className={'landing-extra-section landing-extra-'+kind+(kind==='split'&&photos?' with-image':'')} key={id}
   {...type} style={{...sectorBackgroundStyle(background),...type.style} as CSSProperties}>
   {(title||text||preview||(href&&buttonLabel))&&<div className="landing-extra-copy">{(title||preview)&&<h2>{title||'Nueva sección'}</h2>}{text&&<p>{text}</p>}{href&&buttonLabel&&<a className="landing-extra-cta-link" href={href}>{buttonLabel} <span aria-hidden="true">→</span></a>}</div>}
   {photos? <LandingGallery gallery={gallery} original={kind==='split'?image:undefined}/>:null}
   {visibleCards.length>0&&<div className="landing-extra-icon-grid">
    {visibleCards.map((card,index)=><article key={index}><i><Icon name={card.icon}/></i>{card.title&&<h3>{card.title}</h3>}{card.text&&<p>{card.text}</p>}</article>)}
   </div>}
   {kind==='faq'&&rows.length>0&&<div className="landing-extra-faq">
    {rows.map(({title,text},index)=><details key={index}><summary>{title||'Pregunta '+(index+1)}</summary><p>{text}</p></details>)}
   </div>}
   {kind==='stats'&&rows.length>0&&<dl className="landing-extra-entries">
    {rows.map(({title,text},index)=><div key={index}><dt>{title}</dt><dd>{text}</dd></div>)}
   </dl>}
   {kind==='testimonials'&&rows.length>0&&<div className="landing-extra-entries">
    {rows.map(({title,text},index)=><figure key={index}><blockquote>{text}</blockquote><figcaption>{title}</figcaption></figure>)}
   </div>}
  </section>;
 })}</>;
}
