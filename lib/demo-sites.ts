import {landingIconKey,normalizeLandingImage,normalizeLandingBackgrounds,normalizeLandingGalleries,normalizeLandingTextStyles,type LandingGalleries,type LandingTextStyles,normalizeExtraLandingSections,type ExtraLandingSection,type LandingBackgrounds} from './landing-backgrounds';
import {normalizeCatalogUrl} from './accounting-landing';
import {demoSections} from './demo-sections';

export type DemoCard = [string, string, string];
export type DemoPoint = [string, string];
type SupportedDemo = keyof typeof demoSections;

export type DemoSite = {
 id: string; label: string; brand: string; brandLine: string; logoImage:string; tag: string;
 title: string; copy: string; cta: string; contactCta: string; actionLabel: string;
 catalogUrl: string; showCatalogButton: boolean; backgrounds: LandingBackgrounds; extraSections:ExtraLandingSection[];textStyles:LandingTextStyles;galleries:LandingGalleries;
 image: string; aboutImage: string; accent: string; dark: string;
 aboutTitle: string; about: string; sectionTitle: string; sectionIntro: string;
 processTitle: string; steps: string[]; processImage: string;
 pillars: DemoPoint[]; whyTitle: string; whyIntro: string; whyImage: string; reasons: DemoPoint[];
 closingTitle: string; closingCopy: string; closingImage: string;
 cards: DemoCard[]; clients: string[]; clientLogos: string[]; showClientMarquee: boolean; marqueeTitle: string;
 phone: string; whatsapp: string; address: string; email: string;
};

export type DemoSitesContent = { demos: DemoSite[]; legalAreas: [string,string][] };
export const accountingDemoId = 'contable';
export const accountingDemoLabel = 'Estudio contable';

const photo = (id: string, width: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=82`;
const contact = {phone:'(+51) 999 999 999', whatsapp:'51999999999', address:'Lima, Perú', email:'',logoImage:'',catalogUrl:'',showCatalogButton:false,backgrounds:{},extraSections:[],textStyles:{},galleries:{}};

const sampleClientNames = ['ESTUDIO NORTE','GRUPO ANDES','PROYECTO SUR','EQUIPO PACÍFICO','COMUNIDAD LIMA'];
type BaseDemo = Omit<DemoSite,'pillars'|'whyTitle'|'whyIntro'|'whyImage'|'reasons'|'processImage'|'closingImage'|'clientLogos'|'showClientMarquee'|'marqueeTitle'>;
const baseSites: {demos:BaseDemo[];legalAreas:DemoSitesContent['legalAreas']} = {
 demos: [
  {...contact, ...{
    "id": "abogados",
    "label": "Abogados",
    "brand": "LEXA",
    "brandLine": "ESTUDIO JURÍDICO",
    "tag": "ASESORÍA LEGAL EN LIMA",
    "title": "Decisiones legales con un rumbo claro",
    "copy": "Asesoramos a empresas y personas en contratos, cumplimiento y resolución de controversias. Cuéntanos tu caso para coordinar una primera reunión.",
    "cta": "Ver áreas de práctica",
    "contactCta": "Coordinar una consulta",
    "actionLabel": "Consultar por esta área",
    "accent": "#e7bf7a",
    "dark": "#132a3b",
    "aboutTitle": "Entendemos el caso antes de plantear una estrategia",
    "about": "En la primera reunión revisamos los antecedentes, los documentos disponibles y los plazos. A partir de esa información definimos el alcance de la asesoría contigo.",
    "sectionTitle": "Áreas de práctica",
    "sectionIntro": "Encuentra el área que corresponde a tu consulta.",
    "processTitle": "Así atendemos tu consulta",
    "steps": [
      "Cuéntanos el motivo de tu consulta",
      "Revisamos antecedentes y plazos",
      "Coordinamos la asesoría y próximos pasos"
    ],
    "closingTitle": "Conversemos sobre tu caso",
    "closingCopy": "Indícanos el tema de tu consulta y el mejor horario para contactarte.",
    "clients": [],
    "cards": [
      [
        "⚖",
        "Derecho corporativo",
        "Contratos, constitución de empresas y acuerdos entre socios."
      ],
      [
        "§",
        "Resolución de controversias",
        "Evaluación de alternativas para conflictos civiles y comerciales."
      ],
      [
        "✓",
        "Cumplimiento",
        "Revisión de riesgos legales, procesos internos y obligaciones."
      ],
      [
        "↗",
        "Derecho laboral",
        "Asesoría en relaciones de trabajo y prevención de conflictos."
      ],
      [
        "◇",
        "Derecho tributario",
        "Acompañamiento frente a consultas y procedimientos tributarios."
      ],
      [
        "▤",
        "Bienes e inmuebles",
        "Revisión de documentos para compraventas, alquileres y trámites registrales."
      ]
    ]
  }, image:photo('1450101499163-c8848c66ca85',1800), aboutImage:photo('1521791055366-0d553872125f',1200)},
  {...contact, ...{
    "id": "odontologia",
    "label": "Odontología",
    "brand": "ALBA",
    "brandLine": "CLÍNICA DENTAL",
    "tag": "ATENCIÓN DENTAL EN LIMA",
    "title": "Cuida tu sonrisa, paso a paso",
    "copy": "Reserva una evaluación dental. Te explicamos las opciones, el tiempo estimado y el presupuesto antes de iniciar tu tratamiento.",
    "cta": "Ver especialidades",
    "contactCta": "Reservar una cita",
    "actionLabel": "Consultar por este tratamiento",
    "accent": "#8de7d9",
    "dark": "#103c41",
    "aboutTitle": "Tu primera cita empieza con una evaluación",
    "about": "Revisamos tu salud bucal, conversamos sobre lo que te preocupa y te explicamos el plan. Puedes consultar por controles, atención infantil y horarios disponibles.",
    "sectionTitle": "Especialidades dentales",
    "sectionIntro": "Elige un motivo de consulta para coordinar tu evaluación.",
    "processTitle": "De la primera cita al seguimiento",
    "steps": [
      "Elige el motivo de consulta",
      "Coordina día y hora por WhatsApp",
      "Recibe tu evaluación y plan de atención"
    ],
    "closingTitle": "Reserva una evaluación dental",
    "closingCopy": "Indica el tratamiento que te interesa y tu disponibilidad para que podamos coordinar la cita.",
    "clients": [],
    "cards": [
      [
        "✦",
        "Limpieza y prevención",
        "Evaluación y orientación para el cuidado diario de dientes y encías."
      ],
      [
        "◎",
        "Ortodoncia",
        "Consulta sobre alineación, controles y alternativas según tu evaluación."
      ],
      [
        "◇",
        "Implantes dentales",
        "Evaluación de alternativas para reemplazar dientes perdidos."
      ],
      [
        "♡",
        "Odontopediatría",
        "Citas y controles dentales para niñas y niños."
      ],
      [
        "✚",
        "Endodoncia",
        "Evaluación de molestias y tratamientos para conservar el diente."
      ],
      [
        "↗",
        "Estética dental",
        "Consulta sobre opciones para mejorar la apariencia de la sonrisa."
      ]
    ]
  }, image:photo('1629909613654-28e377c37b09',1800), aboutImage:photo('1606811971618-4486d14f3f99',1200)},
  {...contact, ...{
    "id": "inmobiliaria",
    "label": "Inmobiliarias",
    "brand": "NÓRDICA",
    "brandLine": "DESARROLLO INMOBILIARIO",
    "tag": "DEPARTAMENTOS EN LIMA",
    "title": "Encuentra tu próximo departamento",
    "copy": "Compara ubicaciones, distribución y etapa de entrega. Solicita planos, precios y disponibilidad antes de programar una visita.",
    "cta": "Explorar proyectos",
    "contactCta": "Cotizar un departamento",
    "actionLabel": "Consultar disponibilidad",
    "accent": "#f0d58e",
    "dark": "#23342e",
    "aboutTitle": "Elige con la información que sí necesitas",
    "about": "Consulta por orientación, áreas comunes, metraje y estacionamientos. Resolvemos tus dudas sobre la unidad y te guiamos desde la visita hasta el proceso de compra.",
    "sectionTitle": "Proyectos por distrito",
    "sectionIntro": "Proyectos ilustrativos. Puedes configurar ubicación, área y etapa de entrega para cada ficha.",
    "processTitle": "Cómo cotizar tu depa",
    "steps": [
      "Elige el distrito y la distribución",
      "Solicita planos, precio y disponibilidad",
      "Agenda una visita al proyecto"
    ],
    "closingTitle": "Agenda una visita",
    "closingCopy": "Dinos el distrito y cuántos dormitorios necesitas. Te ayudamos a comparar las opciones.",
    "clients": [],
    "cards": [
      [
        "⌂",
        "Magdalena del Mar",
        "2 y 3 dormitorios · Desde 61 m² · En planos."
      ],
      [
        "◇",
        "Jesús María",
        "1 y 2 dormitorios · Desde 43 m² · Entrega inmediata."
      ],
      [
        "↗",
        "San Miguel",
        "2 y 3 dormitorios · Desde 58 m² · En construcción."
      ]
    ]
  }, image:photo('1600607687920-4e2a09cf159d',1800), aboutImage:photo('1600566753190-17f0baa2a6c3',1200)},
  {...contact, ...{
    "id": "academias",
    "label": "Academias y colegios",
    "brand": "AVANZA",
    "brandLine": "ACADEMIA PREUNIVERSITARIA",
    "tag": "ADMISIÓN UNIVERSITARIA EN PERÚ",
    "title": "Prepárate para tu próximo examen",
    "copy": "Encuentra tu ciclo, compara horarios y elige modalidad presencial o virtual. Practica con simulacros y revisa tu avance con tutoría.",
    "cta": "Ver ciclos y modalidades",
    "contactCta": "Pedir informes",
    "actionLabel": "Consultar por este ciclo",
    "accent": "#ffd06d",
    "dark": "#1c3263",
    "aboutTitle": "Un plan de estudio que puedas seguir",
    "about": "Organizamos las clases por objetivos y usamos práctica guiada para identificar qué temas reforzar. Consulta por materiales, horarios y acompañamiento durante el ciclo.",
    "sectionTitle": "Ciclos de preparación",
    "sectionIntro": "Consulta modalidad, fechas de inicio y horarios del programa que te interesa.",
    "processTitle": "Cómo matricularte",
    "steps": [
      "Escoge la universidad o modalidad",
      "Consulta fechas, horarios y vacantes",
      "Confirma la matrícula con el equipo de admisión"
    ],
    "closingTitle": "Solicita informes de matrícula",
    "closingCopy": "Cuéntanos a qué universidad postulas y si prefieres clases en sede o virtuales.",
    "clients": [],
    "cards": [
      [
        "∑",
        "Preparación UNI",
        "Refuerza matemática y ciencias con ejercicios guiados y simulacros."
      ],
      [
        "◎",
        "Preparación San Marcos",
        "Repaso por áreas, práctica semanal y seguimiento de tu avance."
      ],
      [
        "↗",
        "Ciclo virtual",
        "Clases en vivo y materiales para organizar tu preparación desde casa."
      ]
    ]
  }, image:photo('1523050854058-8df90110c9f1',1800), aboutImage:photo('1509062522246-3755977927d7',1200)}
 ],
 legalAreas: [
  ['Derecho corporativo','Contratos, constitución de empresas y acuerdos entre socios.'],
  ['Resolución de controversias','Evaluación de alternativas para conflictos civiles y comerciales.'],
  ['Cumplimiento','Revisión de riesgos legales, procesos internos y obligaciones.'],
  ['Derecho laboral','Asesoría en relaciones de trabajo y prevención de conflictos.'],
  ['Derecho tributario','Acompañamiento frente a consultas y procedimientos tributarios.'],
  ['Bienes e inmuebles','Revisión de documentos para compraventas, alquileres y trámites registrales.'],
 ],
};

const txt = (value:unknown,fallback:string,max=800) => typeof value==='string'?value.slice(0,max):fallback;
const color = (value:unknown,fallback:string) => /^#[0-9a-f]{6}$/i.test(String(value))?String(value):fallback;
function record(value:unknown):Record<string,unknown>{
 return value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
}
function strings(value:unknown,fallback:string[],count:number,length:number){
 return Array.isArray(value)?value.filter((item):item is string=>typeof item==='string').slice(0,count).map(item=>item.slice(0,length)):fallback;
}

export const defaultDemoSites: DemoSitesContent = {
 legalAreas:baseSites.legalAreas,
 demos:baseSites.demos.map(base=>{
  const sections=demoSections[base.id as SupportedDemo];
  const cards=[...base.cards];
  if('extra' in sections)cards.push(...sections.extra.map(([icon,title,description]):DemoCard=>[icon,title,description]));
  return {
   ...base,cards,processImage:base.aboutImage,closingImage:base.image,whyImage:base.image,
   pillars:sections.pillars.map(([title,description])=>[title,description]),
   whyTitle:sections.whyTitle,whyIntro:sections.whyIntro,
   reasons:sections.reasons.map(([title,description])=>[title,description]),
   clients:sampleClientNames,clientLogos:[],showClientMarquee:true,marqueeTitle:'EMPRESAS Y ALIADOS DE EJEMPLO',
  };
 }),
};

function pointList(value:unknown,fallback:DemoPoint[]):DemoPoint[]{
 const incoming=Array.isArray(value)?value:[];
 return fallback.map(([title,description],index)=>{
  const entry=Array.isArray(incoming[index])?incoming[index]:[];
  return [txt(entry[0],title,100),txt(entry[1],description,240)];
 });
}

export function normalizeDemoSites(value:unknown):DemoSitesContent{
 const raw=record(value);
 const incoming=Array.isArray(raw.demos)?raw.demos.map(record):[];
 const demos=defaultDemoSites.demos.map((base,index)=>{
  const item=incoming.find(candidate=>candidate.id===base.id) || (!incoming[index]?.id?incoming[index]:undefined) || {};
  const incomingCards=Array.isArray(item.cards)?item.cards:[];
  const legacyAreas=base.id==='abogados'&&typeof item.sectionTitle!=='string'&&Array.isArray(raw.legalAreas)?raw.legalAreas:[];
  const cards=base.cards.map((card,i):DemoCard=>{
   if(Array.isArray(legacyAreas[i]))return [card[0],txt(legacyAreas[i][0],card[1],100),txt(legacyAreas[i][1],card[2],260)];
   const next=Array.isArray(incomingCards[i])?incomingCards[i]:[];
   return [landingIconKey(next[0])??txt(next[0],card[0],10),txt(next[1],card[1],100),txt(next[2],card[2],260)];
  });
  return {
   ...base,cards,brand:txt(item.brand,base.brand,80),brandLine:txt(item.brandLine,base.brandLine,100),logoImage:normalizeLandingImage(item.logoImage),
   tag:txt(item.tag,base.tag,120),title:txt(item.title,base.title,200),copy:txt(item.copy,base.copy,600),
   cta:txt(item.cta,base.cta,60),contactCta:txt(item.contactCta,base.contactCta,60),
   extraSections:normalizeExtraLandingSections(item.extraSections),textStyles:normalizeLandingTextStyles(item.textStyles),galleries:normalizeLandingGalleries(item.galleries),backgrounds:normalizeLandingBackgrounds(item.backgrounds),catalogUrl:normalizeCatalogUrl(item.catalogUrl),showCatalogButton:item.showCatalogButton===true,
   actionLabel:txt(item.actionLabel,base.actionLabel,60),image:txt(item.image,base.image,1000),
   aboutImage:txt(item.aboutImage,base.aboutImage,1000),accent:color(item.accent,base.accent),dark:color(item.dark,base.dark),
   aboutTitle:txt(item.aboutTitle,base.aboutTitle,180),about:txt(item.about,base.about,700),
   sectionTitle:txt(item.sectionTitle,base.sectionTitle,120),sectionIntro:txt(item.sectionIntro,base.sectionIntro,300),
   processTitle:txt(item.processTitle,base.processTitle,120),steps:strings(item.steps,base.steps,3,150),
   processImage:txt(item.processImage,base.processImage,1000),
   pillars:pointList(item.pillars,base.pillars),reasons:pointList(item.reasons,base.reasons),
   whyTitle:txt(item.whyTitle,base.whyTitle,120),whyIntro:txt(item.whyIntro,base.whyIntro,300),
   whyImage:txt(item.whyImage,base.whyImage,1000),closingImage:txt(item.closingImage,base.closingImage,1000),
   closingTitle:txt(item.closingTitle,base.closingTitle,120),closingCopy:txt(item.closingCopy,base.closingCopy,300),
   clients:strings(Array.isArray(item.clients)&&!item.clients.length&&typeof item.showClientMarquee!=='boolean'?undefined:item.clients,base.clients,12,60),
   clientLogos:strings(item.clientLogos,base.clientLogos,20,1200),
   showClientMarquee:item.showClientMarquee!==false,marqueeTitle:txt(item.marqueeTitle,base.marqueeTitle,100),
   phone:txt(item.phone,base.phone,40),
   whatsapp:txt(item.whatsapp,base.whatsapp,30),address:txt(item.address,base.address,180),email:txt(item.email,base.email,120),
  };
 });
 const incomingAreas=Array.isArray(raw.legalAreas)?raw.legalAreas:[];
 const legalAreas=defaultDemoSites.legalAreas.map((area,index):[string,string]=>{
  const next=Array.isArray(incomingAreas[index])?incomingAreas[index]:[];
  return [txt(next[0],area[0],120),txt(next[1],area[1],320)];
 });
 return {demos,legalAreas};
}
