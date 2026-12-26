'use client';
import { useEffect, useState } from 'react';
import Catalog from '../page';
import CreatorPanel from '../creator-panel';
import { CATALOG_CREATOR, WEBSITE_CREATOR } from '@/lib/creator-domains';
import { templates, type TemplateKey } from '@/lib/catalog-templates';
export default function AdminPage(){
 const [ready,setReady]=useState(false);
 useEffect(()=>setReady(true),[]);
 if(!ready)return <main style={{minHeight:'100vh',background:'#081831'}}/>;
 if(location.hostname===WEBSITE_CREATOR)return <CreatorPanel sitesOnly/>;
 if(location.hostname===CATALOG_CREATOR)return <CreatorPanel/>;
 const raw=new URLSearchParams(location.search).get('catalogo')||'ropa';
 const template=(raw in templates?raw:'ropa') as TemplateKey;
 return <Catalog template={template} startAdmin/>;
}
