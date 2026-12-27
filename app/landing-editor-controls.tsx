'use client';

import {useEffect,useId,useState} from 'react';
import {accountingDemoId,accountingDemoLabel,defaultDemoSites} from '@/lib/demo-sites';
import {sectorBackgroundStyle,type ExtraLandingSection,type SectorBackground} from '@/lib/landing-backgrounds';
import './landing-editor-controls.css';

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

export function ExtraSectionsMenu({items,selected,onSelect,onAdd}:{
 items:ExtraLandingSection[];selected:string;onSelect:(id:string)=>void;onAdd:()=>void;
}){
 return <div className="landing-extra-menu">
  {items.map((item,index)=><button type="button" aria-pressed={selected===item.id} key={item.id} onClick={()=>onSelect(item.id)}>{item.title.trim()||`Sección adicional ${index+1}`}</button>)}
  <button type="button" disabled={items.length>=12} onClick={onAdd}>+ Agregar sección</button>
 </div>;
}

export function ExtraSectionEditor({item,items,onChange,onRemove,upload}:{
 item:ExtraLandingSection;items:ExtraLandingSection[];onChange:(items:ExtraLandingSection[])=>void;
 onRemove:()=>void;upload:(update:(image:string)=>void)=>React.ReactNode;
}){
 const index=items.findIndex(section=>section.id===item.id);
 const update=(values:Partial<ExtraLandingSection>)=>onChange(items.map(section=>section.id===item.id?{...section,...values}:section));
 const move=(delta:number)=>{
  const destination=index+delta;
  if(destination<0||destination>=items.length)return;
  const next=[...items];
  [next[index],next[destination]]=[next[destination],next[index]];
  onChange(next);
 };
 return <div className="landing-extra-editor">
  <BackgroundControls value={item.background} onChange={background=>update({background})}/>
  <div className="landing-extra-fields">
   <label><span>Título</span><input maxLength={130} value={item.title} onChange={event=>update({title:event.target.value})}/></label>
   <label><span>Texto</span><textarea rows={4} maxLength={1200} value={item.text} onChange={event=>update({text:event.target.value})}/></label>
   {upload(image=>update({image}))}
   {item.image&&<button type="button" onClick={()=>update({image:''})}>Quitar imagen</button>}
  </div>
  <div className="landing-extra-actions">
   <button type="button" disabled={index===0} onClick={()=>move(-1)}>Subir sección</button>
   <button type="button" disabled={index===items.length-1} onClick={()=>move(1)}>Bajar sección</button>
   <button type="button" onClick={()=>{onChange(items.filter(section=>section.id!==item.id));onRemove()}}>Quitar sección</button>
  </div>
 </div>;
}
