export const landingSectors = ['notice','header','cover','highlights','about','approach','services','benefits','closing','marquee','contact'] as const;
export type LandingSector = typeof landingSectors[number];
export type SectorBackground = { mode:'solid'|'gradient'; first:string; second:string; angle:number; keepImage?:boolean };
export type LandingBackgrounds = Partial<Record<LandingSector,SectorBackground>>;
export type ExtraLandingSection = {id:string;title:string;text:string;image:string;background?:SectorBackground};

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

export function normalizeExtraLandingSections(value:unknown):ExtraLandingSection[]{
 if(!Array.isArray(value))return [];
 const sections:ExtraLandingSection[]=[];
 const ids=new Set<string>();
 const read=(value:unknown,max:number)=>typeof value==='string'?value.slice(0,max):'';
 for(const item of value.slice(0,12)){
  if(!item||typeof item!=='object'||typeof item.id!=='string'||!/^extra-[a-z\d-]{1,50}$/.test(item.id)||ids.has(item.id))continue;
  ids.add(item.id);
  const image=read(item.image,1200).trim();
  sections.push({id:item.id,title:read(item.title,130),text:read(item.text,1200),image:/^(?:https?:\/\/|\/(?!\/))/i.test(image)?image:'',background:normalizeLandingBackgrounds({about:item.background}).about});
 }
 return sections;
}
