// Only shared demos use these presets. Customer catalogs use their own settings.
const serif = "var(--font-newsreader)";
const sans = "var(--font-dm-sans)";

export const editorialDemos = {
  restaurantes: { paper: "#f4eee1", surface: "#fffbf3", ink: "#30271e", accent: "#76512f", hero: "La carta", cta: "Ver la carta" },
  "detalles-romanticos": { paper: "#f7eee8", surface: "#fffbf8", ink: "#352b28", accent: "#904b53", hero: "Regalos con intención", cta: "Ver regalos" },
  mujer: { paper: "#f4efe6", surface: "#fffaf3", ink: "#292723", accent: "#743b30", hero: "La colección", cta: "Ver colección" },
  "zapatos-mujer": { paper: "#f3ebdf", surface: "#fffbf5", ink: "#33271f", accent: "#71432e", hero: "Zapatos de mujer", cta: "Ver zapatos" },
  perfumeria: { paper: "#f5f0e4", surface: "#fffdf7", ink: "#25231e", accent: "#605543", hero: "La colección de perfumes", cta: "Ver perfumes" },
  postres: { paper: "#eef2e8", surface: "#fafbf4", ink: "#27372b", accent: "#416146", hero: "La vitrina de postres", cta: "Ver postres" },
  accesorios: { paper: "#f3efe7", surface: "#fffdf8", ink: "#292723", accent: "#665238", hero: "Accesorios para todos los días", cta: "Ver accesorios" },
} as const;

export const editableEditorialFonts = [
  [serif, "Newsreader"],
  [sans, "DM Sans"],
] as const;

export function isEditorialDemo(slug: string): slug is keyof typeof editorialDemos {
  return Object.prototype.hasOwnProperty.call(editorialDemos, slug);
}

export function withEditorialDemoDesign(store: Record<string, unknown>) {
  const slug = String(store.slug || "");
  if (!isEditorialDemo(slug) || store.template_key !== slug) return store;
  let settings: { key: string; image?: string; color?: string }[] = [];
  try {
    const parsed = JSON.parse(String(store.category_settings || "[]"));
    if (Array.isArray(parsed)) settings = parsed.filter((item) => item && typeof item.key === "string");
  } catch {}
  if (settings.some((item) => item.key === "__EDITORIAL_DEMO_V1__")) return store;
  const { paper, surface, ink, accent, hero, cta } = editorialDemos[slug];
  return {
    ...store,
    accent, background_color: paper, collection_background_color: paper,
    background_image: "", collection_background_image: "", collection_motion: "none",
    surface_color: surface, surface_style: "solid", surface_background_image: "",
    text_color: ink, button_color: accent, secondary_color: ink, hero_button_color: paper,
    font_family: sans, heading_font: serif, hero_font: serif, store_name_font: serif,
    hero_eyebrow_font: sans, hero_highlight_font: serif, hero_description_font: sans,
    hero_cta_font: sans, product_font: sans, price_font: sans, button_font: sans,
    catalog_title: hero, hero_eyebrow: "", hero_highlight: "", hero_description: "", hero_cta_label: cta,
    category_settings: JSON.stringify([
      { key: "__EDITORIAL_DEMO_V1__", label: "", image: "", color: "" },
      { key: "__HERO_COLORS__", label: "", image: JSON.stringify({ eyebrow: paper, title: "#fffdf8", highlight: paper, description: "#fffdf8", logoStripBackground: paper }), color: "" },
      { key: "__CATEGORY_BACKGROUND__", label: "", image: "", color: paper },
      ...settings.filter((item) => !["__HERO_COLORS__", "__CATEGORY_BACKGROUND__"].includes(item.key)),
    ]),
  };
}
