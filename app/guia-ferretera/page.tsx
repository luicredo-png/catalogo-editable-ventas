import type {Metadata} from 'next';
import GuiaFerreteraHome from './public-site';

export const metadata:Metadata={
 title:'Guía Ferretera | Ferretería, construcción e industria',
 description:'Información, negocios y capacitación para el sector ferretero en el Perú.',
};

export default function Page(){
 return <GuiaFerreteraHome/>;
}
