'use client';

import {useEffect,useId,useRef,useState,type ChangeEvent} from 'react';
import {accountingDemoId,accountingDemoLabel,defaultDemoSites} from '@/lib/demo-sites';
import {landingButtonUrl,landingFontNames,landingIconKey,landingIconNames,sectionKinds,sectorBackgroundStyle,type ExtraLandingSection,type LandingGallery,type LandingIconKey,type LandingTextStyle,type SectionKind,type SectorBackground} from '@/lib/landing-backgrounds';
import {Icon} from './landing-icons';
import './landing-editor-controls.css';
import './landing-studio.css';

const demoChoices=[...defaultDemoSites.demos,{id:accountingDemoId,label:accountingDemoLabel}];

export function DemoEditorPicker({selected,onSelect,onLeave}:{
 selected:string;onSelect?:(id:string)=>void;onLeave?:()=>boolean;
}){
 return <label className="landing-demo-picker">
  <span>Demo para editar</span>
  <select value={selected} onChange={event=>{
   const id=event.target.value;
   if(id!==accountingDemoId&&onSelect){onSelect(id);return}
   if(onLeave&&!onLeave()){event.currentTarget.value=selected;return}
   location.assign(id===accountingDemoId?'/demo-sitios/admin/contabilidad':`/demo-sitios/admin?rubro=${id}`);
  }}>
   {demoChoices.map(demo=><option key={demo.id} value={demo.id}>{demo.label}</option>)}
  </select>
 </label>;
}

function ColorControl({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){
 const id=useId();
 const [draft,setDraft]=useState(value);
 useEffect(()=>setDraft(value),[value]);
 return <div className="landing-background-color">
  <label htmlFor={id}>{label}</label>
  <input aria-label={label+' (paleta)'} type="color" value={value} onChange={event=>onChange(event.target.value)}/>
  <input id={id} value={draft} maxLength={7} spellCheck={false} onBlur={()=>setDraft(value)} onChange={event=>{
   const next=event.target.value;
   setDraft(next);
   if(/^#[\da-f]{6}$/i.test(next))onChange(next);
  }}/>
 </div>;
}

export function BackgroundControls({value,onChange,first='#091427',second='#243759',overImage=false}:{
 value?:SectorBackground;onChange:(value:SectorBackground|undefined)=>void;first?:string;second?:string;overImage?:boolean;
}){
 const draft=value??{mode:'solid',first,second,angle:135};
 return <fieldset className="landing-background-settings">
  <legend>Fondo de la sección</legend>
  <label><span>Tipo de fondo</span>
   <select value={value?.mode??'original'} onChange={event=>{
    const mode=event.target.value;
    onChange(mode==='original'?undefined:{...draft,mode:mode==='gradient'?'gradient':'solid'});
   }}>
    <option value="original">Diseño original</option>
    <option value="solid">Un solo color</option>
    <option value="gradient">Dos colores en degradado</option>
   </select>
  </label>
  {value&&<>
   <div className="landing-background-options">
    <ColorControl label={value.mode==='gradient'?'Primer color':'Color de fondo'} value={value.first} onChange={first=>onChange({...value,first})}/>
    {value.mode==='gradient'&&<ColorControl label="Segundo color" value={value.second} onChange={second=>onChange({...value,second})}/>}
   </div>
   {value.mode==='gradient'&&<label><span>Dirección del degradado · {value.angle}°</span><input type="range" min={0} max={360} value={value.angle} onChange={event=>onChange({...value,angle:Number(event.target.value)})}/></label>}
   {overImage&&<label className="landing-background-keep"><input type="checkbox" checked={value.keepImage!==false} onChange={event=>onChange({...value,keepImage:event.target.checked})}/> Mantener la foto debajo del color</label>}
   <span aria-hidden="true" className="landing-background-swatch" style={sectorBackgroundStyle(value)}/>
  </>}
 </fieldset>;
}

export function TextStyleControls({value={},onChange}:{value?:LandingTextStyle;onChange:(value:LandingTextStyle)=>void}){
 return <fieldset className="landing-design-controls">
  <legend>Color y tipografía</legend>
  <div className="landing-design-fields">
   {([['headingFont','Fuente de los títulos'],['font','Fuente del texto']] as const).map(([key,label])=><label key={key}>
    <span>{label}</span>
    <select value={value[key]??''} onChange={event=>onChange({...value,[key]:event.target.value||undefined})}>
     <option value="">Fuente original</option>
     {Object.entries(landingFontNames).map(([id,name])=><option key={id} value={id}>{name}</option>)}
    </select>
   </label>)}
   {([['headingColor','Color de los títulos'],['color','Color del texto']] as const).map(([key,label])=><div key={key}>
    <ColorControl label={label} value={value[key]??'#ffffff'} onChange={color=>onChange({...value,[key]:color})}/>
    {value[key]?<button type="button" className="landing-quiet-button" onClick={()=>onChange({...value,[key]:undefined})}>Restaurar color original</button>:<small>Color original</small>}
   </div>)}
  </div>
 </fieldset>;
}

export function GalleryEditor({value,onChange,upload,original}:{
 value?:LandingGallery;onChange:(gallery:LandingGallery)=>void;upload:(file:File)=>Promise<string>;original?:string;
}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const gallery=value??{images:[],transition:'fade' as const};
 const latest=useRef({gallery,onChange});
 latest.current={gallery,onChange};
 async function addImages(event:ChangeEvent<HTMLInputElement>){
  const files=Array.from(event.target.files??[]).slice(0,8-gallery.images.length);
  event.target.value='';
  if(!files.length)return;
  setBusy(true);setMessage('');
  const images:string[]=[];
  let failures=0;
  for(const file of files){
   try{images.push(await upload(file))}catch{failures++}
  }
  const current=latest.current;
  current.onChange({...current.gallery,images:[...new Set([...current.gallery.images,...images])].slice(0,8)});
  setMessage(failures?'Algunas fotos no se pudieron subir. Revisa el formato y vuelve a intentar.':images.length+' fotos agregadas.');
  setBusy(false);
 }
 function move(index:number,direction:number){
  const images=[...gallery.images],destination=index+direction;
  if(destination<0||destination>=images.length)return;
  [images[index],images[destination]]=[images[destination],images[index]];
  onChange({...gallery,images});
 }
 return <fieldset className="landing-gallery-editor">
  <legend>{original?'Fotos adicionales':'Fotos de la galería'}</legend>
  <label><span>Subir imágenes</span><input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy||gallery.images.length>=8} onChange={addImages}/></label>
  <small role="status">{busy?'Subiendo imágenes…':message||(original?'La foto principal aparece primero. Puedes agregar hasta ocho fotos.':'Puedes subir hasta ocho fotos a la vez.')}</small>
  <label><span>Transición de las fotos</span><select value={gallery.transition} onChange={event=>onChange({...gallery,transition:event.target.value==='slide'?'slide':'fade'})}>
   <option value="fade">Fundido suave</option><option value="slide">Deslizamiento lateral</option>
  </select></label>
  {gallery.images.length>0&&<ul className="landing-gallery-files">{gallery.images.map((image,index)=><li key={image}>
   <img src={image} alt={'Foto '+(index+1)} loading="lazy"/>
   <div>
    <button type="button" disabled={index===0} aria-label={'Adelantar foto '+(index+1)} onClick={()=>move(index,-1)}>←</button>
    <button type="button" disabled={index===gallery.images.length-1} aria-label={'Atrasar foto '+(index+1)} onClick={()=>move(index,1)}>→</button>
    <button type="button" aria-label={'Quitar foto '+(index+1)} onClick={()=>onChange({...gallery,images:gallery.images.filter(src=>src!==image)})}>×</button>
   </div>
  </li>)}</ul>}
 </fieldset>;
}

const types=Object.entries(sectionKinds) as [SectionKind,string][];
const typeDetails:Record<SectionKind,string>={split:'Texto junto a una foto.',gallery:'Fotos con transiciones.',icons:'Servicios o ventajas en tarjetas.',text:'Un mensaje breve a toda la anchura.',cta:'Una invitación con botón y enlace.',faq:'Respuestas que se abren al pulsar.',stats:'Números y resultados de tu negocio.',testimonials:'Opiniones de tus clientes.'};
const typeIcons:Record<SectionKind,LandingIconKey>={split:'ledger',gallery:'image',icons:'star',text:'book',cta:'phone',faq:'chat',stats:'chart',testimonials:'heart'};

export function IconPicker({value,onChange}:{value:string;onChange:(value:LandingIconKey)=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const search=useRef<HTMLInputElement>(null);
 const title=useId();
 const [query,setQuery]=useState('');
 const selected=landingIconKey(value);
 const plain=(text:string)=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const icons=(Object.entries(landingIconNames) as [LandingIconKey,string][]).filter(([key,label])=>plain(label+' '+key).includes(plain(query.trim())));
 return <div className="landing-icon-picker">
  <span>Icono</span>
  <button type="button" className="landing-icon-trigger" aria-haspopup="dialog" onClick={()=>{setQuery('');dialog.current?.showModal();search.current?.focus()}}>
   {selected?<Icon name={selected}/>:value&&<span aria-hidden="true">{value}</span>}
   <span>{selected?landingIconNames[selected]:value?'Icono actual':'Sin icono'}</span><strong>Elegir icono</strong>
  </button>
  <dialog ref={dialog} className="landing-section-dialog landing-icon-dialog" aria-labelledby={title}>
   <header><h2 id={title}>Elegir icono</h2><button type="button" className="landing-quiet-button" aria-label="Cerrar" onClick={()=>dialog.current?.close()}>×</button></header>
   <input ref={search} type="search" aria-label="Buscar icono" placeholder="Busca por nombre" value={query} onChange={event=>setQuery(event.target.value)}/>
   <div className="landing-icon-options" role="group" aria-label="Iconos disponibles">
    {icons.map(([icon,label])=><button key={icon} type="button" aria-pressed={selected===icon} onClick={()=>{onChange(icon);dialog.current?.close()}}><Icon name={icon}/><span>{label}</span></button>)}
   </div>
   {!icons.length&&<p role="status">No se encontraron iconos.</p>}
  </dialog>
 </div>;
}

export function ExtraSectionsMenu({items,selected,onSelect,onAdd}:{
 items:ExtraLandingSection[];selected:string;onSelect:(id:string)=>void;onAdd:(kind:SectionKind)=>void;
}){
 const dialog=useRef<HTMLDialogElement>(null);
 const title=useId();
 return <div className="landing-extra-menu">
  {items.map((item,index)=><button type="button" aria-pressed={selected===item.id} key={item.id} onClick={()=>onSelect(item.id)}>{item.title.trim()||sectionKinds[item.kind??'split']+' '+(index+1)}</button>)}
  <button type="button" disabled={items.length>=12} onClick={()=>dialog.current?.showModal()}>+ Agregar sección</button>
  <dialog ref={dialog} className="landing-section-dialog" aria-labelledby={title}>
   <header><h2 id={title}>¿Qué sección quieres agregar?</h2><button type="button" aria-label="Cerrar" onClick={()=>dialog.current?.close()}>×</button></header>
   <div className="landing-template-options">{types.map(([kind,label])=><button key={kind} type="button" onClick={()=>{dialog.current?.close();onAdd(kind)}}>
    <Icon name={typeIcons[kind]}/><strong>{label}</strong><span>{typeDetails[kind]}</span>
   </button>)}</div>
  </dialog>
 </div>;
}

export function ExtraSectionEditor({item,items,onChange,onRemove,uploadImage,uploadFile}:{
 item:ExtraLandingSection;items:ExtraLandingSection[];onChange:(items:ExtraLandingSection[])=>void;
 onRemove:()=>void;uploadImage:(update:(image:string)=>void)=>React.ReactNode;uploadFile:(file:File)=>Promise<string>;
}){
 const index=items.findIndex(section=>section.id===item.id);
 const kind=item.kind??'split';
 const cards=item.cards??[];
 const entries=item.entries??[];
 const entryLabels=kind==='faq'?['Pregunta','Respuesta']:kind==='stats'?['Cifra','Descripción de la cifra']:['Nombre','Testimonio'];
 const latest=useRef({items,onChange});
 latest.current={items,onChange};
 const update=(values:Partial<ExtraLandingSection>)=>{
  const current=latest.current;
  current.onChange(current.items.map(section=>section.id===item.id?{...section,...values}:section));
 };
 const move=(delta:number)=>{
  const destination=index+delta;
  if(destination<0||destination>=items.length)return;
  const next=[...items];
  [next[index],next[destination]]=[next[destination],next[index]];
  onChange(next);
  requestAnimationFrame(()=>document.querySelector('[data-editor-sector="'+CSS.escape(item.id)+'"]')?.scrollIntoView({block:'start',behavior:'instant'}));
 };
 return <div className="landing-extra-editor">
  <h2>{item.title||sectionKinds[kind]}</h2>
  <label><span>Tipo de sección</span><select value={kind} onChange={event=>update({kind:event.target.value as SectionKind})}>{types.map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label>
  <TextStyleControls value={item.textStyle} onChange={textStyle=>update({textStyle})}/>
  <div className="landing-extra-fields">
   <label><span>Título</span><input maxLength={130} value={item.title} onChange={event=>update({title:event.target.value})}/></label>
   <label><span>Texto</span><textarea rows={3} maxLength={1200} value={item.text} onChange={event=>update({text:event.target.value})}/></label>
   {kind==='split'&&<>
    {uploadImage(image=>update({image}))}
    {item.image&&<button type="button" onClick={()=>update({image:''})}>Quitar imagen principal</button>}
   </>}
   {(kind==='split'||kind==='gallery')&&<GalleryEditor value={item.gallery} original={kind==='split'?item.image:undefined} onChange={gallery=>update({gallery})} upload={uploadFile}/>}
   {kind==='cta'&&<>
    <label><span>Texto del botón</span><input maxLength={70} value={item.buttonLabel??''} onChange={event=>update({buttonLabel:event.target.value})}/></label>
    <label><span>Enlace del botón</span><input inputMode="url" maxLength={1200} placeholder="https://wa.me/51999999999" value={item.buttonUrl??''} onChange={event=>update({buttonUrl:event.target.value})}/></label>
    {item.buttonUrl&&!landingButtonUrl(item.buttonUrl)&&<small role="status">Escribe un enlace válido que empiece con https://.</small>}
   </>}
   {(kind==='faq'||kind==='stats'||kind==='testimonials')&&<div className="landing-icon-cards">
    {entries.map((entry,index)=>{
     const change=(part:'title'|'text',value:string)=>update({entries:entries.map((candidate,position)=>position===index?{...candidate,[part]:value}:candidate)});
     return <fieldset className="landing-icon-card-editor" key={index}>
      <legend>{entryLabels[0]} {index+1}</legend>
      <label><span>{entryLabels[0]}</span><input maxLength={130} value={entry.title} onChange={event=>change('title',event.target.value)}/></label>
      <label><span>{entryLabels[1]}</span><textarea maxLength={500} rows={2} value={entry.text} onChange={event=>change('text',event.target.value)}/></label>
      <button type="button" className="landing-quiet-button" onClick={()=>update({entries:entries.filter((_,position)=>position!==index)})}>Quitar</button>
     </fieldset>;
    })}
    <button type="button" className="landing-quiet-button" disabled={entries.length>=8} onClick={()=>update({entries:[...entries,{title:'',text:''}]})}>+ Agregar {entryLabels[0].toLowerCase()}</button>
   </div>}
   {kind==='icons'&&<div className="landing-icon-cards">
    {cards.map((card,index)=>{
     const change=(values:Partial<typeof card>)=>update({cards:cards.map((candidate,position)=>position===index?{...candidate,...values}:candidate)});
     return <fieldset className="landing-icon-card-editor" key={index}>
      <legend>Tarjeta {index+1}</legend>
      <IconPicker value={card.icon} onChange={icon=>change({icon})}/>
      <label><span>Título de la tarjeta</span><input maxLength={130} value={card.title} onChange={event=>change({title:event.target.value})}/></label>
      <label><span>Descripción de la tarjeta</span><textarea maxLength={500} rows={2} value={card.text} onChange={event=>change({text:event.target.value})}/></label>
      <button type="button" className="landing-quiet-button" onClick={()=>update({cards:cards.filter((_,position)=>position!==index)})}>Quitar tarjeta</button>
     </fieldset>;
    })}
    <button type="button" className="landing-quiet-button" disabled={cards.length>=8} onClick={()=>update({cards:[...cards,{icon:'check',title:'',text:''}]})}>+ Agregar tarjeta</button>
   </div>}
  </div>
  <BackgroundControls value={item.background} onChange={background=>update({background})}/>
  <div className="landing-extra-actions">
   <button type="button" disabled={index===0} onClick={()=>move(-1)}>Subir sección</button>
   <button type="button" disabled={index===items.length-1} onClick={()=>move(1)}>Bajar sección</button>
   <button type="button" onClick={()=>{onChange(items.filter(section=>section.id!==item.id));onRemove()}}>Quitar sección</button>
  </div>
 </div>;
}
export async function uploadLandingImage(template:'landing-contable'|'demo-sites',file:File):Promise<string>{
 const body=new FormData();
 body.append('file',file);
 const response=await fetch('/api/upload?template='+template,{method:'POST',body});
 if(!response.ok)throw new Error('No se pudo subir la imagen');
 const data=await response.json() as {url?:unknown};
 if(typeof data.url!=='string'||!data.url)throw new Error('No se recibió el enlace de la imagen');
 return data.url;
}
