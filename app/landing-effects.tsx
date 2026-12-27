'use client';

import {useEffect,useRef,type CSSProperties} from 'react';
import {sectorBackgroundStyle,type ExtraLandingSection} from '@/lib/landing-backgrounds';
import './landing-extra.css';

export function useLandingReveal(textSelector:string,imageSelector:string,preview=false,extraCount=0){
 const rootRef=useRef<HTMLElement>(null);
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

export function ClientMarquee({logos,names=[],preview=false,title='EMPRESAS QUE CONFÍAN EN NOSOTROS',style}:{
 logos:string[];names?:string[];preview?:boolean;title?:string;style?:CSSProperties;
}){
 const items=[
  ...logos.filter(Boolean).map((src,index)=>({src,label:`Logo de cliente ${index+1}`})),
  ...names.filter(name=>name.trim()).map(label=>({src:'',label})),
 ];
 if(!items.length)return preview?<section className="client-marquee client-marquee-empty" style={style}><p>{title}</p><div><b>La marquesina aparecerá aquí</b><span>Agrega logos desde la sección «Marquesina».</span></div></section>:null;
 const repeated=Array.from({length:Math.max(6,items.length)},(_,index)=>items[index%items.length]);
 return <section className="client-marquee" aria-label={title} style={style}>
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
 return <>{sections.map(({id,title,text,image,background})=>(preview||title.trim()||text.trim()||image)&&
  <section id={id} className={`landing-extra-section${image?' with-image':''}`} key={id} style={sectorBackgroundStyle(background)}>
   <div>{(title||preview)&&<h2>{title||'Nueva sección'}</h2>}{text&&<p>{text}</p>}</div>
   {image&&<img src={image} alt="" loading="lazy"/>}
  </section>
 )}</>;
}
