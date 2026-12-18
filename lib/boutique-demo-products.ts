import type { TemplateProduct } from "./catalog-templates";

const sizes = (values: string[]) => [{ name: "Talla", values }];
const clothing = sizes(["XS", "S", "M", "L"]);
const shoes = sizes(["35", "36", "37", "38", "39", "40"]);

function product(id: number, name: string, category: string, description: string, price: number, image: string, options: TemplateProduct["options"]): TemplateProduct {
  return { id, name, category, description, price, oldPrice: 0, image: `/demo-boutique/${image}.webp`, active: true, options };
}

export const boutiqueDemoProducts: Partial<Record<string, TemplateProduct[]>> = {
  mujer: [
    product(-8101, "Blazer de lino marfil", "SASTRERÍA", "Corte relajado y solapa clásica.", 189, "blazer-marfil", clothing),
    product(-8102, "Vestido midi satinado negro", "VESTIDOS", "Caída suave y silueta recta.", 159, "vestido-saten", clothing),
    product(-8103, "Chaleco sastre grafito", "SASTRERÍA", "Corte entallado con botones al frente.", 109, "chaleco-sastre", clothing),
    product(-8104, "Jean índigo wide leg", "DENIM", "Tiro alto y pierna amplia.", 129, "jean-indigo", sizes(["26", "28", "30", "32"])),
  ],
  "zapatos-mujer": [
    product(-8201, "Zapatilla retro avellana", "ZAPATILLAS", "Perfil bajo y acabado de gamuza.", 149, "zapatilla-retro", shoes),
    product(-8202, "Mary Jane deportiva de malla", "BALERINAS", "Malla liviana con correa ajustable.", 129, "mary-jane", shoes),
    product(-8203, "Slingback plata", "TACONES", "Punta fina y taco bajo.", 149, "slingback-plata", shoes),
    product(-8204, "Zapatilla retro vino", "ZAPATILLAS", "Gamuza color vino y suela baja.", 159, "retro-vino", shoes),
  ],
};

export function addBoutiqueDemoProducts<T extends { image?: unknown }>(slug: string, products: T[]): (T | TemplateProduct)[] {
  const examples = boutiqueDemoProducts[slug];
  if (!examples) return products;
  const existingImages = new Set(products.map(item => item.image));
  return [...examples.filter(item => !existingImages.has(item.image)), ...products];
}
