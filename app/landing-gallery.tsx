'use client';

import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {type LandingGallery as Gallery} from '@/lib/landing-backgrounds';

export function LandingGallery({gallery,original='',alt='',className='',background=false,overlay}:{
 gallery?:Gallery;original?:string;alt?:string;className?:string;background?:boolean;overlay?:string;
}){
 const container=useRef<HTMLDivElement>(null);
 const [index,setIndex]=useState(0),[direction,setDirection]=useState(1);
 const [playing,setPlaying]=useState(true),[inView,setInView]=useState(false);
 const images=[...new Set([original,...(gallery?.images??[])].filter(Boolean))];
 const count=images.length;
 const active=Math.min(index,count-1);
 useEffect(()=>{
  const element=container.current;
  const view=element?.ownerDocument.defaultView;
  if(!element||!view||count<2)return;
  const observer=new view.IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.1});
  observer.observe(element);
  return()=>observer.disconnect();
 },[count]);
 useEffect(()=>{
  const view=container.current?.ownerDocument.defaultView;
  if(!view||!playing||!inView||count<2||view.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const timer=view.setInterval(()=>{
   if(view.document.hidden||container.current?.matches(':hover,:focus-within'))return;
   setDirection(1);
   setIndex(value=>(Math.min(value,count-1)+1)%count);
  },4600);
  return()=>view.clearInterval(timer);
 },[count,inView,playing]);
 const select=(next:number,heading:number)=>{setDirection(heading);setIndex((next+count)%count)};
 if(!count)return null;
 return <div className={'landing-gallery '+className+(background?' landing-gallery-background':'')} ref={container}
  role={count>1?'region':undefined} aria-label={count>1?'Galería de imágenes':undefined}
  data-transition={gallery?.transition??'fade'} style={{'--gallery-overlay':overlay,'--gallery-direction':direction} as CSSProperties}>
  <div className="landing-gallery-slides">
   {images.map((src,position)=><img key={src} className={position===active?'is-active':undefined} src={src}
    alt={background?'':alt||('Imagen '+(position+1))} aria-hidden={position!==active||background} decoding="async" loading={background?'eager':'lazy'}/>)}
  </div>
  {count>1&&<div className="landing-gallery-controls">
   <button type="button" aria-label="Foto anterior" onClick={()=>select(active-1,-1)}>‹</button>
   <div className="landing-gallery-dots" role="group" aria-label="Elegir foto">
    {images.map((src,position)=><button key={src} type="button" aria-label={'Foto '+(position+1)} aria-pressed={position===active} onClick={()=>select(position,position>=active?1:-1)}/>)}
   </div>
   <button type="button" aria-label="Foto siguiente" onClick={()=>select(active+1,1)}>›</button>
   <button type="button" aria-label={playing?'Pausar galería':'Reproducir galería'} onClick={()=>setPlaying(!playing)}>{playing?'Ⅱ':'▶'}</button>
  </div>}
 </div>;
}
