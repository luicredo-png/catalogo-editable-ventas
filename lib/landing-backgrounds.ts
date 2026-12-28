export const landingSectors = ['notice','header','cover','highlights','about','approach','services','benefits','closing','marquee','contact'] as const;
export type LandingSector = typeof landingSectors[number];
export type SectorBackground = { mode:'solid'|'gradient'; first:string; second:string; angle:number; keepImage?:boolean };
export type LandingBackgrounds = Partial<Record<LandingSector,SectorBackground>>;
export const landingFontNames = {outfit:'Outfit',space:'Space Grotesk',inter:'Inter',playfair:'Playfair Display',oswald:'Oswald',cinzel:'Cinzel',newsreader:'Newsreader','dm-sans':'DM Sans','bodoni-moda':'Bodoni Moda'} as const;
type LandingFont = keyof typeof landingFontNames;
export type LandingTextStyle = {color?:string; headingColor?:string; font?:LandingFont; headingFont?:LandingFont};
export type LandingGallery = {images:string[]; transition:'fade'|'slide'};
export const gallerySectors = ['cover','about','approach','benefits','closing'] as const;
export type GallerySector = typeof gallerySectors[number];
export type LandingTextStyles = Partial<Record<LandingSector,LandingTextStyle>>;
export type LandingGalleries = Partial<Record<GallerySector,LandingGallery>>;
export const sectionKinds = {split:'Texto e imagen',gallery:'Galería de fotos',icons:'Tarjetas con iconos',text:'Texto destacado',cta:'Botón de contacto',faq:'Preguntas frecuentes',stats:'Cifras destacadas',testimonials:'Testimonios'} as const;
export type SectionKind = keyof typeof sectionKinds;
export const landingIconNames = {ledger:'Documento',chart:'Gráfico',growth:'Crecimiento',shield:'Escudo',balance:'Balanza',people:'Equipo',briefcase:'Maletín',target:'Objetivo',folder:'Carpeta',calculator:'Calculadora',check:'Confirmación',building:'Empresa',clock:'Tiempo',star:'Estrella',pin:'Ubicación',heart:'Corazón',
 camera:'Cámara',image:'Imagen',video:'Video',globe:'Sitio web',phone:'Teléfono',mail:'Correo',chat:'Conversación',calendar:'Calendario',
 home:'Casa',store:'Tienda',key:'Llave',truck:'Envío',bag:'Bolsa',cart:'Carrito',tag:'Etiqueta',gift:'Regalo',
 wallet:'Billetera',coins:'Monedas',card:'Tarjeta',award:'Premio',lock:'Candado',bookmark:'Marcador',sparkles:'Destellos',bolt:'Energía',
 medical:'Salud',tooth:'Odontología',book:'Libro',cap:'Educación',tool:'Herramienta',leaf:'Naturaleza',coffee:'Café',compass:'Orientación',
 } as const;
export type LandingIconKey = keyof typeof landingIconNames;
export function landingIconKey(value:unknown):LandingIconKey|undefined{
 return typeof value==='string'&&Object.hasOwn(landingIconNames,value)?value as LandingIconKey:undefined;
}
export type LandingIconCard = {icon:LandingIconKey; title:string; text:string};
export type ExtraLandingSection = {
 id:string; title:string; text:string; image:string; kind?:SectionKind;
 background?:SectorBackground; textStyle?:LandingTextStyle; gallery?:LandingGallery; cards?:LandingIconCard[];
 entries?:{title:string;text:string}[]; buttonLabel?:string; buttonUrl?:string;
};

const read = (value:unknown,max:number) => typeof value==='string'?value.slice(0,max):'';
const readColor = (value:unknown) => typeof value==='string'&&/^#[\da-f]{6}$/i.test(value)?value:undefined;
const readFont = (value:unknown):LandingFont|undefined => typeof value==='string'&&Object.hasOwn(landingFontNames,value)?value as LandingFont:undefined;
export const normalizeLandingImage = (value:unknown) => {
 const url=read(value,1200).trim();
 return /^(?:https?:\/\/|\/(?!\/))/i.test(url)?url:'';
};
function asRecord(value:unknown):Record<string,unknown>{
 return value&&typeof value==='object'?value as Record<string,unknown>:{};
}
function normalizeTextStyle(value:unknown):LandingTextStyle|undefined{
 const item=asRecord(value);
 const style={color:readColor(item.color),headingColor:readColor(item.headingColor),font:readFont(item.font),headingFont:readFont(item.headingFont)};
 return Object.values(style).some(Boolean)?style:undefined;
}
export function normalizeLandingTextStyles(value:unknown):LandingTextStyles{
 const raw=asRecord(value), styles:LandingTextStyles={};
 for(const sector of landingSectors){
  const style=normalizeTextStyle(raw[sector]);
  if(style)styles[sector]=style;
 }
 return styles;
}
function normalizeGallery(value:unknown):LandingGallery|undefined{
 const raw=asRecord(value);
 const images=Array.isArray(raw.images)?[...new Set(raw.images.slice(0,8).map(normalizeLandingImage).filter(Boolean))]:[];
 return images.length?{images,transition:raw.transition==='slide'?'slide':'fade'}:undefined;
}
export function normalizeLandingGalleries(value:unknown):LandingGalleries{
 const raw=asRecord(value), galleries:LandingGalleries={};
 for(const sector of gallerySectors){
  const gallery=normalizeGallery(raw[sector]);
  if(gallery)galleries[sector]=gallery;
 }
 return galleries;
}
export function landingTextProps(style?:LandingTextStyle){
 if(!style)return {};
 const font=(value?:LandingFont)=>value?'var(--font-'+value+'),'+(['playfair','cinzel','newsreader','bodoni-moda'].includes(value)?'Georgia,serif':'Arial,sans-serif'):undefined;
 const tokens=[style.color&&'text-color',style.headingColor&&'heading-color',style.font&&'text-font',style.headingFont&&'heading-font'].filter(Boolean);
 return {'data-landing-type':tokens.join(' '),style:{
  '--section-text-color':style.color, '--section-heading-color':style.headingColor,
  '--section-text-font':font(style.font), '--section-heading-font':font(style.headingFont),
 }};
}

export function normalizeLandingBackgrounds(value:unknown):LandingBackgrounds{
 const backgrounds:LandingBackgrounds={};
 if(!value||typeof value!=='object')return backgrounds;
 const raw=value as Record<string,unknown>;
 for(const sector of landingSectors){
  const item=raw[sector];
  if(!item||typeof item!=='object')continue;
  const {mode,first,second,angle,keepImage} = item as Partial<SectorBackground>;
  if(mode!=='solid'&&mode!=='gradient')continue;
  if(typeof first!=='string'||!/^#[\da-f]{6}$/i.test(first))continue;
  backgrounds[sector]={
   mode,first,second:typeof second==='string'&&/^#[\da-f]{6}$/i.test(second)?second:first,
   angle:typeof angle==='number'&&Number.isFinite(angle)?Math.max(0,Math.min(360,Math.round(angle))):135,
   keepImage:keepImage!==false,
  };
 }
 return backgrounds;
}

export function sectorBackgroundStyle(background:SectorBackground|undefined, image?:string){
 if(!background)return undefined;
 const {mode,first,second,angle}=background;
 if(image&&background.keepImage!==false){
  const end=mode==='solid'?first:second;
  return {backgroundImage:`linear-gradient(${angle}deg,${first}f5,${end}96),url(${JSON.stringify(image)})`};
 }
 return {backgroundColor:first,backgroundImage:mode==='gradient'?`linear-gradient(${angle}deg,${first},${second})`:'none'};
}

export function landingButtonUrl(value:unknown){
 const input=read(value,1200).trim();
 if(/[\\\x00-\x1f]/.test(input))return '';
 if(/^\/(?!\/)/.test(input))return input;
 try{
  const url=new URL(input);
  return (url.protocol==='https:'||url.protocol==='http:')&&url.hostname?url.href:'';
 }catch{return '';}
}

export function normalizeExtraLandingSections(value:unknown):ExtraLandingSection[]{
 if(!Array.isArray(value))return [];
 const sections:ExtraLandingSection[]=[];
 const ids=new Set<string>();
 for(const item of value.slice(0,12)){
  if(!item||typeof item!=='object'||typeof item.id!=='string'||!/^extra-[a-z\d-]{1,50}$/.test(item.id)||ids.has(item.id))continue;
  ids.add(item.id);
  const kind=typeof item.kind==='string'&&Object.hasOwn(sectionKinds,item.kind)?item.kind as SectionKind:'split';
  const cards=(Array.isArray(item.cards)?item.cards.slice(0,8):[]).map((value:unknown)=>{
   const card=asRecord(value);
   const icon=landingIconKey(card.icon)??'check';
   return {icon,title:read(card.title,130),text:read(card.text,500)};
  });
  sections.push({
   id:item.id, title:read(item.title,130), text:read(item.text,1200), image:normalizeLandingImage(item.image), kind,
   background:normalizeLandingBackgrounds({about:item.background}).about,
   textStyle:normalizeTextStyle(item.textStyle), gallery:normalizeGallery(item.gallery), cards,
   entries:(Array.isArray(item.entries)?item.entries.slice(0,8):[]).map((value:unknown)=>{
    const entry=asRecord(value);
    return {title:read(entry.title,130),text:read(entry.text,500)};
   }),
   buttonLabel:read(item.buttonLabel,70), buttonUrl:landingButtonUrl(item.buttonUrl),
  });
 }
 return sections;
}
