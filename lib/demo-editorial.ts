// Only shared demos use these presets. Customer catalogs use their own settings.
export const editorialDemos = {
  ropa: { paper: "#e9e2da", surface: "#fcf8f4", ink: "#2f1924", accent: "#492936", display: "bodoni-moda", product: "dm-sans", body: "geist-sans" },
  restaurantes: { paper: "#f1ded0", surface: "#fff8ee", ink: "#3a231e", accent: "#742e29", display: "libre-baskerville", product: "libre-baskerville", body: "inter" },
  "detalles-romanticos": { paper: "#f8e6e8", surface: "#fff6f5", ink: "#411c2a", accent: "#9c203b", display: "cormorant", product: "cormorant", body: "dm-sans" },
  mujer: { paper: "#e8e9ef", surface: "#ffffff", ink: "#1c2030", accent: "#262d4c", display: "inter", product: "inter", body: "geist-sans" },
  "zapatos-mujer": { paper: "#ede9e4", surface: "#fffdfa", ink: "#282126", accent: "#692c43", display: "playfair", product: "dm-sans", body: "dm-sans" },
  perfumeria: { paper: "#eae2ee", surface: "#fdf7ff", ink: "#261833", accent: "#3c2851", display: "newsreader", product: "newsreader", body: "inter" },
  postres: { paper: "#f9ebbf", surface: "#fffaf0", ink: "#3e2421", accent: "#74364a", display: "abril", product: "abril", body: "outfit" },
  accesorios: { paper: "#dfeae8", surface: "#f6fcf9", ink: "#193b36", accent: "#28554d", display: "bodoni-moda", product: "bodoni-moda", body: "dm-sans" },
} as const;

export const editableEditorialFonts = [
  ["var(--font-newsreader)", "Newsreader"],
  ["var(--font-dm-sans)", "DM Sans"],
  ["var(--font-libre-baskerville)", "Libre Baskerville"],
  ["var(--font-bodoni-moda)", "Bodoni Moda"],
  ["var(--font-geist-sans)", "Geist"],
] as const;

export function isEditorialDemo(slug: string): slug is keyof typeof editorialDemos {
  return Object.prototype.hasOwnProperty.call(editorialDemos, slug);
}

export function demoCoverTextBackdrop(slug: string) {
  return slug === "restaurantes" || slug === "perfumeria" || slug === "postres";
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
  const { paper, surface, ink, accent, display, product, body } = editorialDemos[slug];
  const heading = `var(--font-${display})`;
  const text = `var(--font-${body})`;
  return {
    ...store,
    accent, background_color: paper, collection_background_color: paper,
    background_image: "", collection_background_image: "", collection_motion: "none",
    surface_color: surface, surface_style: "solid", surface_background_image: "",
    text_color: ink, button_color: accent, secondary_color: ink, hero_button_color: paper,
    font_family: text, heading_font: heading, hero_font: heading, store_name_font: heading,
    hero_eyebrow_font: text, hero_highlight_font: heading, hero_description_font: text,
    hero_cta_font: text, product_font: `var(--font-${product})`, price_font: text, button_font: text,
    category_settings: JSON.stringify([
      { key: "__EDITORIAL_DEMO_V1__", label: "", image: "", color: "" },
      { key: "__HERO_COLORS__", label: "", image: JSON.stringify({ eyebrow: paper, title: "#fffdf8", highlight: paper, description: "#fffdf8", logoStripBackground: accent }), color: "" },
      { key: "__CATEGORY_BACKGROUND__", label: "", image: "", color: paper },
      ...settings.filter((item) => !["__HERO_COLORS__", "__CATEGORY_BACKGROUND__"].includes(item.key)),
    ]),
  };
}
