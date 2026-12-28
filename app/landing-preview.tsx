'use client';

import {useCallback,useEffect,useRef,useState,type FocusEvent,type ReactNode,type RefObject} from 'react';
import {createPortal} from 'react-dom';

export function useEditorNavigation(form:RefObject<HTMLElement|null>,ready:boolean){
 const [active,setActive]=useState('');
 useEffect(()=>{
  const nav=form.current?.parentElement?.querySelector<HTMLElement>('.landing-studio-sectors');
  const button=nav?.querySelector<HTMLElement>('[aria-pressed=true]');
  if(!nav||!button)return;
  const area=nav.getBoundingClientRect(), item=button.getBoundingClientRect();
  if(item.left<area.left||item.right>area.right)nav.scrollLeft+=item.left-area.left-(area.width-item.width)/2;
  if(innerWidth>980){
   const sidebar=nav.closest('aside');
   const bounds=sidebar?.getBoundingClientRect();
   if(sidebar&&bounds&&(item.top<bounds.top||item.bottom>bounds.bottom))sidebar.scrollTop+=item.top-bounds.top-bounds.height/2;
  }
 },[active,form]);
 useEffect(()=>{
  const editor=form.current;
  if(!ready||!editor)return;
  let frame=0;
  const read=()=>{
   frame=0;
   const sections=[...editor.querySelectorAll<HTMLElement>('[data-editor-sector]')];
   if(!sections.length)return;
   const marker=window.matchMedia('(max-width:980px)').matches?185:118;
   let current=sections[0];
   for(const section of sections){
    if(section.getBoundingClientRect().top>marker)break;
    current=section;
   }
   setActive(current.dataset.editorSector??'');
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(read)};
  const observer=new ResizeObserver(schedule);
  observer.observe(editor);
  const mutation=new MutationObserver(schedule);
  mutation.observe(editor,{childList:true});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  read();
  return ()=>{
   cancelAnimationFrame(frame);
   observer.disconnect();
   mutation.disconnect();
   window.removeEventListener('scroll',schedule);
   window.removeEventListener('resize',schedule);
  };
 },[form,ready]);
 const goTo=useCallback((id:string)=>{
  requestAnimationFrame(()=>{
   const section=form.current?.querySelector<HTMLElement>('[data-editor-sector="'+CSS.escape(id)+'"]');
   if(!section)return;
   section.scrollIntoView({block:'start',behavior:'instant'});
   setActive(id);
  });
 },[form]);
 const focusSector=useCallback((event:FocusEvent<HTMLElement>)=>{
  const card=(event.target as HTMLElement).closest<HTMLElement>('[data-editor-sector]');
  if(card?.dataset.editorSector)setActive(card.dataset.editorSector);
 },[]);
 return [active,goTo,focusSector] as const;
}

const previewDocument='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="landing-preview-root"></div></body></html>';

export function LandingPreview({children,target,publicHref,expanded,onExpand,siteKey}:{
 children:ReactNode;target:string;publicHref:string;expanded:boolean;onExpand:(open:boolean)=>void;siteKey:string;
}){
 const iframe=useRef<HTMLIFrameElement>(null),stage=useRef<HTMLDivElement>(null),expandButton=useRef<HTMLButtonElement>(null);
 const rootRef=useRef<HTMLElement|null>(null);
 const [root,setRoot]=useState<HTMLElement|null>(null);
 const [mode,setMode]=useState<'desktop'|'mobile'>('desktop');
 const [available,setAvailable]=useState({width:0,height:0});
 const width=mode==='desktop'?1440:390;
 const scale=mode==='desktop'?Math.min(1,available.width/width):Math.min(1,available.width/width,available.height/844);
 const height=mode==='mobile'?844:Math.max(900,Math.floor(available.height/(scale||1)));
 const prepare=useCallback(()=>{
  const doc=iframe.current?.contentDocument;
  const mount=doc?.getElementById('landing-preview-root');
  if(!doc||!mount)return;
  if(mount===rootRef.current)return;
  rootRef.current=mount;
  doc.documentElement.className=document.documentElement.className;
  doc.body.className=document.body.className;
  for(const sheet of document.querySelectorAll('link[rel="stylesheet"],style')){
   doc.head.appendChild(sheet.cloneNode(true));
  }
  setRoot(mount);
 },[]);
 useEffect(()=>{
  const element=stage.current;
  if(!element)return;
  const observer=new ResizeObserver(([entry])=>setAvailable({width:entry.contentRect.width,height:entry.contentRect.height}));
  observer.observe(element);
  return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!root)return;
  const doc=root.ownerDocument;
  const view=doc.defaultView;
  if(!view)return;
  let highlighted:HTMLElement|null=null;
  const move=(animate:boolean)=>{
   const next=root.querySelector<HTMLElement>(target);
   if(!next)return;
   if(highlighted!==next){
    highlighted?.removeAttribute('data-landing-preview-active');
    highlighted=next;
    next.setAttribute('data-landing-preview-active','');
   }
   const isHeader=['#inicio','.company-nav','.accounting-notice','.accounting-nav'].includes(target);
   const top=isHeader?0:Math.max(0,view.scrollY+next.getBoundingClientRect().top-12);
   const smooth=animate&&!view.matchMedia('(prefers-reduced-motion: reduce)').matches;
   view.scrollTo({top,behavior:smooth?'smooth':'instant'});
  };
  const frame=view.requestAnimationFrame(()=>move(true));
  let cancelled=false;
  if(doc.fonts?.status==='loading')void doc.fonts.ready.then(()=>{if(!cancelled)move(false)});
  return()=>{
   cancelled=true;
   view.cancelAnimationFrame(frame);
   highlighted?.removeAttribute('data-landing-preview-active');
  };
 },[expanded,mode,root,siteKey,target,height]);
 useEffect(()=>{
  if(!root)return;
  const protectLinks=(event:MouseEvent)=>{
   const link=(event.target as HTMLElement|null)?.closest('a');
   const href=link?.getAttribute('href');
   if(!href)return;
   if(href.startsWith('#')){
    event.preventDefault();
    root.ownerDocument.getElementById(href.slice(1))?.scrollIntoView({block:'start',container:'nearest'} as ScrollIntoViewOptions);
   }else if(!link?.target){
    link?.setAttribute('target','_blank');
    link?.setAttribute('rel','noopener noreferrer');
   }
  };
  root.addEventListener('click',protectLinks);
  return()=>root.removeEventListener('click',protectLinks);
 },[root]);
 useEffect(()=>{
  if(!expanded)return;
  const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){onExpand(false);expandButton.current?.focus()}};
  const doc=root?.ownerDocument;
  window.addEventListener('keydown',close);
  doc?.addEventListener('keydown',close);
  return()=>{window.removeEventListener('keydown',close);doc?.removeEventListener('keydown',close)};
 },[expanded,onExpand,root]);
 return <aside id="landing-live-preview" className={'landing-real-preview'+(expanded?' is-expanded':'')} aria-label="Vista previa en vivo">
  <header>
   <strong>Vista previa en vivo</strong>
   <div className="landing-preview-toolbar">
    <div role="group" aria-label="Tamaño de pantalla">
     <button type="button" aria-pressed={mode==='desktop'} onClick={()=>setMode('desktop')}>Escritorio</button>
     <button type="button" aria-pressed={mode==='mobile'} onClick={()=>setMode('mobile')}>Celular</button>
    </div>
    <button ref={expandButton} type="button" aria-expanded={expanded} onClick={()=>onExpand(!expanded)}>{expanded?'Cerrar':'Ampliar'}</button>
    <a href={publicHref} target="_blank" rel="noreferrer">Abrir ↗</a>
   </div>
  </header>
  <div className="landing-real-preview-stage" ref={stage}>
   <div className="landing-real-preview-frame" style={{width:width*scale,height:height*scale}}>
    <iframe ref={iframe} srcDoc={previewDocument} title="Sitio web en vivo" onLoad={prepare} width={width} height={height} style={{transform:'scale('+scale+')'}}/>
   </div>
  </div>
  {root&&createPortal(children,root)}
 </aside>;
}
