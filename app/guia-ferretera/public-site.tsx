'use client';

import {useEffect,useState} from 'react';
import GuiaFerretera from '../estudio-contable/guia-ferretera';
import {defaultAccountingLanding,normalizeAccountingLanding} from '@/lib/accounting-landing';

export default function GuiaFerreteraHome(){
 const [content,setContent]=useState(defaultAccountingLanding);

 useEffect(()=>{
  const request=new AbortController();
  fetch('/api/accounting-landing',{signal:request.signal}).then(async response=>{
   if(!response.ok)return;
   const {content:stored}=await response.json() as {content:unknown};
   const next=normalizeAccountingLanding(stored);
   if(next.brochureLabel==='guia-ferretera-v1'&&!request.signal.aborted)setContent(next);
  }).catch(()=>{});
  return()=>request.abort();
 },[]);

 return <GuiaFerretera admin={false} base={content} key={content.brochureLabel}/>;
}
