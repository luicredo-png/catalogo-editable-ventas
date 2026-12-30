"use client";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { templates, type TemplateKey } from "@/lib/catalog-templates";
import { demoCoverTextBackdrop, editableEditorialFonts, isEditorialDemo, withEditorialDemoDesign } from "@/lib/demo-editorial";
import { DemoBrand } from "./demo-brand";
import { addBoutiqueDemoProducts } from "@/lib/boutique-demo-products";
import {
  generatedBusinessHeroDefaults,
  isGeneratedBusinessKey,
} from "@/lib/generated-business-catalogs";

const catalogMenuItems: { key: TemplateKey; label: string }[] = [
  { key: "comida-rapida", label: "Fast food" },
  { key: "restaurantes", label: "Restaurante" },
  { key: "detalles-romanticos", label: "Detalles" },
  { key: "ropa", label: "Ropa" },
  { key: "mujer", label: "Mujer" },
  { key: "zapatos-mujer", label: "Zapatos" },
  { key: "perfumeria", label: "Perfumería" },
  { key: "postres", label: "Postres" },
  { key: "accesorios", label: "Accesorios" },
];

const CLOTHING_WHATSAPP_MESSAGE =
  "Hola 👋🔥 quiero pedir {producto}. Mi talla es: {talla} ✅\nDeseo confirmar disponibilidad y realizar mi compra.\nCatálogo: {catalogo}";

function customerSubdomain(hostname: string) {
  const host = hostname.toLowerCase().replace(/:\d+$/, "");
  const base = ["xn--micatlogo-41a.shop", "sitioweb.shop", "micatalago.shop"].find(
    (candidate) => host.endsWith(`.${candidate}`),
  );
  if (!base) return "";
  if (!host.endsWith(`.${base}`)) return "";
  const subdomain = host.slice(0, -(base.length + 1));
  return subdomain && subdomain !== "www" && subdomain !== "creador" ? subdomain : "";
}

function readableCatalogOrigin(origin: string) {
  return origin.replace(/xn--micatlogo-41a\.shop/gi, "micatálogo.shop");
}

function readableCatalogUrl(template: TemplateKey) {
  if (typeof location === "undefined") return catalogPath(template);
  const path = customerSubdomain(location.hostname) ? "/" : catalogPath(template);
  return `${readableCatalogOrigin(location.origin)}${path}`;
}

function whatsappOrderUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}`;
}

function optimizedCatalogImage(src: string) {
  const optimized: Record<string, string> = {
    "/api/media/asset-public-752b985f-8209-4d93-8768-8f0938139ff8.webp": "/demo-detalles/ramo-de-rosas.webp",
    "/api/media/asset-public-cf6c2b5c-a9b6-480f-b86e-36178557456c.webp": "/demo-detalles/corazon-de-chocolates.webp",
    "/api/media/asset-public-1810b99a-eeb8-441d-bc4f-8f85f9809879.webp": "/demo-detalles/desayuno-sorpresa.webp",
    "/api/media/asset-public-2ec0d48c-a4dc-44ae-9cdf-52381ef11e2f.webp": "/demo-detalles/osito-con-corazon.webp",
    "/api/media/asset-public-e6f6a355-6fd3-43f6-85cb-a3afca7247b9.webp": "/demo-detalles/globos-de-corazon.webp",
    "/api/media/asset-public-30e58b9a-a569-42f8-8acd-e3a4843b6c4f.webp": "/demo-detalles/caja-de-rosas.webp",
    "/api/media/asset-public-62e0a3d0-1935-4d93-b121-de7ea5920d6c.webp": "/demo-detalles/canasta-spa.webp",
    "/api/media/asset-public-1f719500-77de-436a-97d7-3cbd5f671bfe.webp": "/demo-detalles/regalo-de-aniversario.webp",
    "/api/media/asset-public-91c9a7c3-f2d6-4b91-8f35-9b17847de9be.webp": "/demo-detalles/portada-ramo.webp",
    "/api/media/asset-public-16677170-ee40-4110-b654-a5d384c085a0.webp": "/demo-detalles/portada-chocolates.webp",
    "/api/media/asset-public-63d6ba4b-9e4c-43f3-aac6-e603625a50c1.webp": "/demo-detalles/portada-desayuno.webp",
    "/api/media/asset-public-45128ea5-9021-4be4-acba-e623d2a75f1d.webp": "/demo-detalles/portada-osito.webp",
    "/api/media/asset-public-02696699-fb5b-4541-88b9-9a5daa8cd5a2.png": "/ropa-demo-logo.webp",
    "/api/media/asset-public-5ad2c609-6d0e-4f69-8f6c-33675269ba00.png": "/mesa-portada.webp",
    "/api/media/asset-public-25445a16-4438-4a3d-ae41-2db5c5a59133.png": "/gmpaonyx-logo-v1.webp",
    "/api/media/asset-public-53f33276-cfee-4884-b3a1-402b280d1c4e.png": "/gmpaonyx-collection-background.webp",
    "/api/media/asset-public-92bac58b-6626-4efe-a3b6-ccf5ff4b49e5.png": "/gmpaonyx-hero.webp",
    "/api/media/asset-public-639dfca1-7c81-4fa0-bdfb-5f7fef85e89d.png": "/gmpaonyx-collection.webp",
    "/api/media/asset-public-eb3e8468-eb0c-41da-8a21-f6ffa1c8593f.png": "/gmpaonyx-surface.webp",
    "/api/media/asset-public-863b27f6-cf32-4f67-a0de-4ff93b37eda9.jpg": "/gmpaonyx-products/GMP-01_VIENTO.webp",
    "/api/media/asset-public-08272056-7c28-40ce-8a94-7ae6e255d365.jpg": "/gmpaonyx-products/GMP-02_BLANCA_LUNA.webp",
  };
  return optimized[src] || src;
}

async function optimizeImageBeforeUpload(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const maxSide = 2000;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) {
      bitmap.close();
      return file;
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.8),
    );
    if (!blob || (scale === 1 && blob.size >= file.size * 0.95)) return file;
    const basename = file.name.replace(/\.[^.]+$/, '') || 'imagen';
    return new File([blob], `${basename}.webp`, {
      type: 'image/webp',
      lastModified: file.lastModified,
    });
  } catch {
    return file;
  }
}

function prioritizeImage(src: string) {
  if (!src || isVideoMedia(src) || typeof Image === "undefined") return;
  const image = new Image();
  image.fetchPriority = "high";
  image.decoding = "async";
  image.src = optimizedCatalogImage(src);
}

type OptionGroup = { name: string; values: string[] };
type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  oldPrice: number;
  image: string;
  options?: OptionGroup[];
  whatsappMessage?: string;
  active: boolean;
  audience?: "all" | "men" | "women";
};
type Store = {
  id: number;
  templateKey: TemplateKey;
  name: string;
  whatsapp: string;
  whatsappMessage: string;
  instagram: string;
  facebook: string;
  locationUrl: string;
  tiktokUrl: string;
  slug: string;
  accent: string;
  backgroundColor: string;
  backgroundImage: string;
  collectionBackgroundColor: string;
  collectionBackgroundImage: string;
  collectionMotion: string;
  collectionOverlayStrength: number;
  mobileColumns: number;
  promoText: string;
  categorySettings: string;
  fontFamily: string;
  headingFont: string;
  heroFont: string;
  storeNameFont: string;
  heroEyebrowFont: string;
  heroHighlightFont: string;
  heroDescriptionFont: string;
  heroCtaFont: string;
  productFont: string;
  priceFont: string;
  buttonFont: string;
  buttonColor: string;
  secondaryColor: string;
  heroButtonColor: string;
  buttonStyle: string;
  secondaryButtonStyle: string;
  heroButtonStyle: string;
  storeAppearance?: string;
  textColor: string;
  surfaceColor: string;
  surfaceStyle: string;
  surfaceBackgroundImage: string;
  overlayStrength: number;
  catalogTitle: string;
  logoUrl: string;
  heroImage: string;
  heroEyebrow: string;
  heroDescription: string;
  heroHighlight: string;
  heroCtaLabel: string;
};
type AdminSection =
  | "quotes"
  | "products"
  | "design"
  | "cover"
  | "layout"
  | "flyers"
  | "whatsapp"
  | "appearance"
  | "business"
  | "clients";
type CartItem = { product: Product; quantity: number };
export default function Home({
  template = "ropa",
  startAdmin = false,
  instantDemo = false,
}: {
  template?: TemplateKey;
  startAdmin?: boolean;
  instantDemo?: boolean;
}) {
  const paintBundledDemo = instantDemo && !isEditorialDemo(template);
  const selectedTemplate = templates[template];
  const [products, setProducts] = useState<Product[]>(
      selectedTemplate.products,
    ),
    [store, setStore] = useState<Store>(
      normalizeStore({
        ...selectedTemplate.store,
        ...designDefaults(template),
        ...heroDefaults(template),
        id: 0,
        templateKey: template,
      }),
    ),
    [activeTemplate, setActiveTemplate] = useState<TemplateKey>(template),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("TODOS"),
    [audience, setAudience] = useState<"all" | "men" | "women">("all"),
    [catalogLoading, setCatalogLoading] = useState(!startAdmin && !paintBundledDemo),
    [catalogFailed, setCatalogFailed] = useState(false),
    [catalogAttempt, setCatalogAttempt] = useState(0),
    [singleCatalog, setSingleCatalog] = useState(false),
    [adminLoading, setAdminLoading] = useState(startAdmin),
    [adminError, setAdminError] = useState(""),
    [adminKey, setAdminKey] = useState(""),
    [section, setSection] = useState<AdminSection>(() => typeof window !== "undefined" && location.hostname.startsWith("creador.") ? "clients" : "products"),
    [editing, setEditing] = useState<Product | null>(null),
    [selected, setSelected] = useState<Product | null>(null),
    [cart, setCart] = useState<CartItem[]>([]),
    [cartOpen, setCartOpen] = useState(false),
    [notice, setNotice] = useState(""),
    [appearanceOverride, setAppearanceOverride] = useState<
      "dark" | "light" | null
    >(null),
    [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const previewOverrideRef = useRef(false);
  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (startAdmin || window.parent === window) return;
    const receivePreview = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      const data = event.data as { type?: string; store?: unknown; products?: Product[] };
      if (data?.type !== "catalog-preview-update" || !data.store || typeof data.store !== "object") return;
      previewOverrideRef.current = true;
      const next = normalizeStore(data.store);
      setStore(next);
      setActiveTemplate(next.templateKey);
      if (Array.isArray(data.products)) setProducts(data.products);
    };
    window.addEventListener("message", receivePreview);
    window.parent.postMessage({ type: "catalog-preview-ready" }, location.origin);
    return () => window.removeEventListener("message", receivePreview);
  }, [startAdmin]);
  useEffect(() => {
    if (!startAdmin) return;
    const requested = new URLSearchParams(location.search).get("seccion");
    if (
      requested === "products" ||
      requested === "design" ||
      requested === "cover" ||
      requested === "layout" ||
      requested === "flyers" ||
      requested === "whatsapp"
    )
      setSection(requested);
  }, [startAdmin]);
  useEffect(() => {
    if (startAdmin) return;
    if (location.hostname.toLowerCase().startsWith("creador.")) {
      location.href = "/admin";
      return;
    }
    let mounted = true;
    let controller: AbortController | undefined;
    setCatalogLoading(true);
    setCatalogFailed(false);
    const tenantSlug = customerSubdomain(location.hostname);
    setSingleCatalog(Boolean(tenantSlug));
    if (tenantSlug === "gmpaonyx")
      prioritizeImage("/gmpaonyx-collection-background.webp");
    const slug =
      tenantSlug ||
      new URLSearchParams(location.search).get("tienda") ||
      template;
    const cacheKey = `catalog-cache:${slug}`;
    const waitsForSavedCatalog = Boolean(tenantSlug) || slug !== template || slug === "ropa" || isEditorialDemo(slug);
    let showedCachedCatalog = false;
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || "null") as {
        savedAt?: number;
        store?: Record<string, unknown>;
        products?: Product[];
      } | null;
      if (
        cached?.store &&
        Array.isArray(cached.products) &&
        Date.now() - Number(cached.savedAt || 0) < 24 * 60 * 60 * 1000
      ) {
        const next = normalizeStore(withEditorialDemoDesign(cached.store));
        prioritizeImage(optimizedCatalogImage(next.logoUrl));
        prioritizeImage(next.heroImage.split("|||")[0] || "");
        prioritizeImage(next.collectionBackgroundImage);
        setProducts(addBoutiqueDemoProducts(slug, cached.products));
        setStore(next);
        setActiveTemplate(next.templateKey);
        setCatalogLoading(false);
        showedCachedCatalog = true;
      }
    } catch {}
    // Demo data is bundled, so it can be painted while the saved version refreshes.
    if (!showedCachedCatalog && !waitsForSavedCatalog) {
      setCatalogLoading(false);
    }
    const refreshCatalog = async () => {
      const url = `/api/catalog?slug=${encodeURIComponent(slug)}`;
      const load = async (retry: boolean) => {
        const request = new AbortController();
        controller = request;
        const timeout = window.setTimeout(() => request.abort(), 6000);
        try {
          const r = await fetch(url, {
            signal: request.signal,
            cache: retry ? "reload" : "default",
          });
          if (!r.ok) throw new Error("catalog_unavailable");
          const data = await r.json();
          if (!data?.store || !Array.isArray(data.products)) throw new Error("catalog_invalid");
          return data;
        } finally {
          window.clearTimeout(timeout);
        }
      };
      try {
        const d = await load(false).catch((error) => {
          if (!mounted) throw error;
          return load(true);
        });
        if (!mounted || previewOverrideRef.current) return;
        const next = normalizeStore(withEditorialDemoDesign(d.store));
        prioritizeImage(optimizedCatalogImage(next.logoUrl));
        prioritizeImage(next.heroImage.split("|||")[0] || "");
        prioritizeImage(next.collectionBackgroundImage);
        setProducts(addBoutiqueDemoProducts(slug, d.products as Product[]));
        setStore(next);
        setActiveTemplate(next.templateKey);
        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({ savedAt: Date.now(), store: d.store, products: d.products }),
          );
        } catch {}
      } catch {
        if (mounted && !previewOverrideRef.current && !showedCachedCatalog && waitsForSavedCatalog)
          setCatalogFailed(true);
      } finally {
        if (mounted) setCatalogLoading(false);
      }
    };
    // The demo already ships with its complete catalog. Let its visible images
    // start downloading first, then refresh saved customizations quietly.
    const refreshDelay = waitsForSavedCatalog ? 0 : 1200;
    const refreshTimer = window.setTimeout(refreshCatalog, refreshDelay);
    return () => {
      mounted = false;
      controller?.abort();
      window.clearTimeout(refreshTimer);
    };
  }, [template, startAdmin, catalogAttempt]);
  useEffect(() => {
    if (startAdmin) return;
    const requested = new URLSearchParams(location.search).get("apariencia");
    if (requested === "light" || requested === "dark")
      setAppearanceOverride(requested);
  }, [startAdmin]);
  useEffect(() => {
    if (!startAdmin) return;
    let mounted = true;
    const tenant = customerSubdomain(location.hostname) || new URLSearchParams(location.search).get("tienda") || "";
    setSingleCatalog(Boolean(tenant));
    fetch(
      `/api/me?template=${template}${tenant ? `&slug=${encodeURIComponent(tenant)}` : ""}`,
    )
      .then((r) => {
        if (r.status === 401) {
          const next = `${location.pathname}${location.search}`;
          location.replace(`/login?next=${encodeURIComponent(next)}`);
          return new Promise<never>(() => {});
        }
        return r.ok ? r.json() : Promise.reject(new Error("admin_unavailable"));
      })
      .then((d) => {
        if (!mounted) return;
        setProducts(d.products);
        setAdminKey("");
        const next = normalizeStore(withEditorialDemoDesign(d.store));
        setStore(next);
        setActiveTemplate(next.templateKey);
      })
      .catch(() => {
        if (mounted)
          setAdminError(
            "No se pudo cargar el administrador. Intenta nuevamente.",
          );
      })
      .finally(() => {
        if (mounted) setAdminLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [startAdmin, template]);
  useEffect(() => {
    if (
      startAdmin ||
      !(activeTemplate === "ropa" || activeTemplate === "zapatos-mujer")
    )
      return;
    const timer = setTimeout(() => {
      const panel = document.querySelector(".clothing-category-panel"),
        ticker = document.querySelector(".promo-ticker");
      if (panel && ticker) ticker.after(panel);
    }, 0);
    return () => clearTimeout(timer);
  }, [startAdmin, activeTemplate, catalogLoading]);
  const audienceTabs = audienceTabsSettings(store.categorySettings);
  const audienceProducts = useMemo(
    () => products.filter((product) => audience === "all" || (product.audience || "all") === "all" || product.audience === audience),
    [products, audience],
  );
  const visible = useMemo(
    () =>
      audienceProducts.filter(
        (p) =>
          p.active &&
          (filter === "TODOS" || p.category === filter) &&
          `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [audienceProducts, filter, query],
  );
  async function saveProduct(p: Product) {
    const isNew = p.id === 0;
    const auth = "";
    const r = await fetch(isNew ? `/api/products${auth}` : `/api/products/${p.id}${auth}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...p, storeId: store.id }),
    });
    if (!r.ok) return toast("No se pudo guardar");
    const d = await r.json();
    setProducts((x) =>
      isNew ? [...x, d.product] : x.map((v) => (v.id === p.id ? p : v)),
    );
    setEditing(null);
    toast("Producto guardado");
  }
  async function removeProduct(p: Product) {
    if (!confirm(`¿Eliminar ${p.name}?`)) return;
    const r = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    if (r.ok) {
      setProducts((x) => x.filter((v) => v.id !== p.id));
      toast("Producto eliminado");
    }
  }
  async function reorderProducts(next: Product[]) {
    const previous = products;
    setProducts(next);
    const response = await fetch("/api/products/reorder", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ storeId: store.id, ids: next.map((product) => product.id) }),
    });
    if (!response.ok) {
      setProducts(previous);
      toast("No se pudo actualizar el orden");
    } else toast("Orden actualizado");
  }
  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...store }),
    });
    toast(r.ok ? "Diseño guardado" : "No se pudo guardar");
  }
  function toast(m: string) {
    setNotice(m);
    setTimeout(() => setNotice(""), 2800);
  }
  const isFood =
    activeTemplate === "restaurantes" || activeTemplate === "comida-rapida";
  const isClothing =
    activeTemplate === "ropa" || activeTemplate === "zapatos-mujer";
  const isDemoHost = typeof window !== "undefined" && ["micatalago.shop", "www.micatalago.shop", "micatalogo.shop", "www.micatalogo.shop"].includes(location.hostname.toLowerCase());
  const heroSlides = store.heroImage.split("|||").filter(Boolean);
  const currentHero = heroSlides[heroSlideIndex % Math.max(1, heroSlides.length)] || "";
  useEffect(() => {
    if (heroSlides.length < 2) return;
    const timer = setInterval(
      () => setHeroSlideIndex((index) => (index + 1) % heroSlides.length),
      5500,
    );
    return () => clearInterval(timer);
  }, [store.heroImage]);
  const clothingHero =
    currentHero ||
    products.find((p) => p.active && p.image)?.image ||
    products[0]?.image ||
    "";
  const collectionVideo = isVideoMedia(store.collectionBackgroundImage);
  const repeatedCollectionVideo = collectionVideo && !singleCatalog && activeTemplate === "ropa" && store.slug === "ropa";
  const coverPreviewMedia=store.heroImage.split("|||").filter(Boolean)[0]||"";
  const heroColors = heroColorSettings(store.categorySettings, store);
  const catalogSearch = searchSettings(store.categorySettings, activeTemplate);
  const style = {
    "--accent": store.accent,
    "--store-bg": store.backgroundColor,
    "--store-image": store.backgroundImage
      ? `url(${optimizedCatalogImage(store.backgroundImage)})`
      : "none",
    "--collection-bg": store.collectionBackgroundColor,
    "--collection-image":
      store.collectionBackgroundImage && !collectionVideo
        ? `url(${optimizedCatalogImage(store.collectionBackgroundImage)})`
        : "none",
    "--collection-overlay": store.collectionBackgroundImage
      ? store.collectionOverlayStrength
      : 0,
    "--surface-image": store.surfaceBackgroundImage
      ? `url(${optimizedCatalogImage(store.surfaceBackgroundImage)})`
      : "none",
    "--women-accent": audienceTabs.womenAccent,
    "--women-background": audienceTabs.womenBackground,
    "--women-text": audienceTabs.womenText,
    "--heading-font": store.headingFont,
    "--hero-font": store.heroFont,
    "--store-name-font": store.storeNameFont,
    "--hero-eyebrow-font": store.heroEyebrowFont,
    "--hero-highlight-font": store.heroHighlightFont,
    "--hero-description-font": store.heroDescriptionFont,
    "--hero-cta-font": store.heroCtaFont,
    "--product-font": store.productFont,
    "--price-font": store.priceFont,
    "--catalog-body-font": store.fontFamily,
    "--button-font": store.buttonFont,
    "--button": store.buttonColor,
    "--button-text": contrastText(store.buttonColor),
    "--secondary": store.secondaryColor,
    "--secondary-text": contrastText(store.secondaryColor),
    "--hero-button": store.heroButtonColor,
    "--hero-button-text": contrastText(store.heroButtonColor),
    "--store-text": store.textColor,
    "--hero-eyebrow-color": heroColors.eyebrow,
    "--hero-title-color": heroColors.title,
    "--hero-highlight-color": heroColors.highlight,
    "--hero-description-color": heroColors.description,
    "--logo-strip-bg": heroColors.logoStripBackground,
    "--logo-filter": heroColors.logoGlow ? `drop-shadow(0 0 18px ${store.accent})` : "none",
    "--surface": store.surfaceColor,
    "--search-color": catalogSearch.color,
    "--overlay": store.backgroundImage ? store.overlayStrength : 0,
    fontFamily: `${store.fontFamily}, Arial, sans-serif`,
    color: store.textColor,
  } as React.CSSProperties;
  // Keep the Worker response deliberately small. The complete catalog is built
  // in the visitor's browser after hydration, avoiding CPU-limit failures when
  // a tenant has many products or images.
  if (!hydrated && !paintBundledDemo)
    return (
      <main className="app-boot-screen" aria-label="Abriendo catálogo">
        <div className="admin-gate-spinner" />
      </main>
    );
  if (adminLoading)
    return (
      <main className="admin-gate">
        <div className="admin-gate-spinner"></div>
        <b>ABRIENDO ADMINISTRADOR</b>
        <span>
          Preparando tu catálogo…
        </span>
      </main>
    );
  if (adminError)
    return (
      <main className="admin-gate">
        <b>NO SE PUDO ABRIR</b>
        <span>{adminError}</span>
        <button onClick={() => location.reload()}>Volver a intentar</button>
        <a href={catalogPath(template)}>Ir al catálogo</a>
      </main>
    );
  if (startAdmin)
    return (
      <AdminV2
        template={activeTemplate}
        products={products}
        store={store}
        setStore={setStore}
        section={section}
        setSection={setSection}
        editing={editing}
        setEditing={setEditing}
        saveProduct={saveProduct}
        removeProduct={removeProduct}
        reorderProducts={reorderProducts}
        saveSettings={saveSettings}
        close={() =>
          (location.href = customerSubdomain(location.hostname)
            ? "/"
            : catalogPath(activeTemplate))
        }
        notice={notice}
      />
    );
  if (catalogLoading)
    return (
      <main className="catalog-loading-screen">
        <span></span>
        <b>Cargando catálogo…</b>
      </main>
    );
  if (catalogFailed)
    return (
      <main className="catalog-loading-screen" role="status">
        <b>No se pudo cargar el catálogo</b>
        <button type="button" onClick={() => setCatalogAttempt((attempt) => attempt + 1)}>
          Reintentar
        </button>
      </main>
    );
  const activeAppearance =
    appearanceOverride || store.storeAppearance || "dark";
  const homeLayout = homeLayoutSettings(store.categorySettings);
  const promoAppearance = promoSettings(store.categorySettings);
  const visualEffects = visualEffectsSettings(store.categorySettings, template);
  const cartEnabled = cartSettings(store.categorySettings).enabled;
  const productDisplay = productDisplaySettings(store.categorySettings);
  const editorialDemo = store.slug === activeTemplate && isEditorialDemo(store.slug);
  const addToCart = (product: Product) => {
    setCart((current) => {
      const found = current.find((item) => item.product.id === product.id);
      return found
        ? current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { product, quantity: 1 }];
    });
    toast("Agregado al carrito");
  };
  return (
    <main
       className={`storefront template-${activeTemplate} audience-view-${audience} ${visualEffects.card3d ? "catalog-3d" : ""} ${visualEffects.heroReveal ? "dia-hero" : ""} ${visualEffects.productSparkles ? "sparkle-products" : ""} appearance-${activeAppearance} hero-size-${homeLayout.heroSize} ${homeLayout.hidden.map((item) => `home-hide-${item}`).join(" ")} ${isFood ? "food-store" : ""} ${isClothing ? "clothing-store" : ""} mobile-cols-${store.mobileColumns} surface-${store.surfaceStyle} whatsapp-button-${store.buttonStyle} secondary-button-${store.secondaryButtonStyle} hero-button-${store.heroButtonStyle}`}
      style={style}
      data-editorial-demo={editorialDemo ? store.slug : undefined}
      data-cover-text-backdrop={heroColors.textBackdrop ? "on" : "off"}
      data-public-demo={!singleCatalog ? "" : undefined}
    >
      {notice && <div className="toast">{notice}</div>}
      <header className="store-header">
        <a href="#top" className="store-logo">
          {store.logoUrl ? (
            <img {...imeramLogoProps(store)} src={optimizedCatalogImage(store.logoUrl)} alt={store.name} fetchPriority="high" />
          ) : !singleCatalog ? (
            <DemoBrand slug={activeTemplate} name={store.name} />
          ) : isClothing ? (
            <b>{store.name}</b>
          ) : (
            <>
              <i></i>
              <b>{store.name}</b>
            </>
          )}
        </a>
        {!singleCatalog && (
          <>
            <div className="template-links">
              {catalogMenuItems.map((item) => (
                <a href={`/${item.key}`} key={item.key} aria-current={activeTemplate === item.key ? "page" : undefined}>{item.label}</a>
              ))}
            </div>
            <label className="demo-mobile-switcher">
              <span>CAMBIAR DEMO</span>
              <span className="demo-mobile-select-wrap">
                <select
                  value={activeTemplate}
                  onChange={(event) => (location.href = `/${event.target.value}`)}
                  aria-label="Cambiar de demo"
                >
                  {catalogMenuItems.map((item) => <option value={item.key} key={item.key}>{item.label}</option>)}
                </select>
                <span className="demo-mobile-arrow" aria-hidden="true"></span>
              </span>
            </label>
            {<button
              onClick={() => (location.href = `/admin?catalogo=${activeTemplate}`)}
            >
              ADMINISTRAR
            </button>}
          </>
        )}
      </header>
      {isClothing ? (
        <>
          <section
            className="clothing-entry"
            id="top"
            style={{
              backgroundImage: `linear-gradient(90deg,rgba(2,5,10,.92) 0%,rgba(2,5,10,.62) 43%,rgba(2,5,10,.1) 76%),url(${optimizedCatalogImage(clothingHero)})`,
            }}
          >
            <SocialLinks store={store} />
            {isVideoMedia(clothingHero) && (
              <video className="hero-cover-video" src={clothingHero} autoPlay muted loop playsInline />
            )}
            {store.logoUrl && (singleCatalog || activeTemplate !== "ropa") && (
              <img
                className="hero-center-logo"
                {...imeramLogoProps(store)} src={optimizedCatalogImage(store.logoUrl)}
                alt={store.name}
              />
            )}
            <div className="clothing-entry-copy">
              {store.heroEyebrow && <span>{store.heroEyebrow}</span>}
              {store.catalogTitle && <h1>{store.catalogTitle}</h1>}
              {store.heroHighlight && <em>{store.heroHighlight}</em>}
              {store.heroDescription && <p>{store.heroDescription}</p>}
              {store.heroCtaLabel && (
                <a href="#coleccion">
                  {store.heroCtaLabel} <b>→</b>
                </a>
              )}
            </div>
            <label className="store-search clothing-hero-search">
              ⌕
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={store.slug==="imeram"?"Buscar productos eléctricos":catalogSearch.text}
              />
            </label>
            <div className="clothing-entry-tag">
              <i></i>
              <span>
                Compra directa
                <br />
                <b>por WhatsApp</b>
              </span>
            </div>
          </section>
          <section
            className="clothing-category-panel"
            id="categorias"
            aria-label="Categorías de moda"
            style={{
              "--category-panel-bg":
                categoryBackgroundColor(store.categorySettings) ||
                store.collectionBackgroundColor,
              "--category-panel-image": categoryBackground(store.categorySettings)
                ? `linear-gradient(#05080d99,#05080d99),url(${optimizedCatalogImage(categoryBackground(store.categorySettings))})`
                : "none",
              backgroundSize: "cover",
              backgroundPosition: "center",
            } as React.CSSProperties}
          >
            {audienceTabs.enabled && <AudienceTabs settings={audienceTabs} value={audience} change={(value) => { setAudience(value); setFilter("TODOS"); }} />}
            <div className="clothing-categories">
              {catalogTypes(audienceProducts, store, clothingHero).map((c) => (
                <button
                  className={filter === c.key ? "active" : ""}
                  onClick={() => setFilter(c.key)}
                  key={c.key}
                >
                  <span style={{ backgroundColor: c.color || undefined }}>
                    {c.image ? <img src={optimizedCatalogImage(c.image)} alt="" loading="lazy" decoding="async" /> : <i></i>}
                  </span>
                  <b>{c.label}</b>
                </button>
              ))}
            </div>
          </section>
          <section className="shipping-banner">
            <div>
              <small>BENEFICIO ONLINE</small>
              <strong>
                ENVÍO GRATIS <span>🚚</span>
              </strong>
              <p>Por compras mayores a S/ 99</p>
            </div>
            <div className="shipping-boxes" aria-hidden="true">
              <i>📦</i>
              <i>🛍️</i>
              <i>📦</i>
            </div>
          </section>
        </>
      ) : (
        <>
          <section
            className="store-hero custom-cover"
            id="top"
            style={
              currentHero && !isVideoMedia(currentHero)
                ? {
                    backgroundImage: `linear-gradient(90deg,rgba(3,7,12,.9),rgba(3,7,12,.58) 55%,rgba(3,7,12,.18)),url(${optimizedCatalogImage(currentHero)})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : undefined
            }
          >
            <SocialLinks store={store} />
            {isVideoMedia(currentHero) && (
              <video
                className="hero-cover-video"
                src={currentHero}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
            )}
            <div className="hero-copy">
              {store.slug==="imeram" && store.logoUrl && <img {...imeramLogoProps(store)} src={store.logoUrl} alt="IMERAM" style={{width:"clamp(120px, 14vw, 190px)",height:"auto",background:"transparent",objectFit:"contain",marginBottom:12}}/>}
              {store.heroEyebrow && <span>{store.heroEyebrow}</span>}
              {store.catalogTitle && <h1>{store.catalogTitle}</h1>}
              {store.heroHighlight && (
                <em className="generic-hero-highlight">
                  {store.heroHighlight}
                </em>
              )}
              {store.heroDescription && <p>{store.heroDescription}</p>}
              {store.heroCtaLabel && (
                <a className="hero-cta" href="#coleccion">
                  {store.heroCtaLabel} <b>→</b>
                </a>
              )}
              <div className="hero-trust">
                <b>{store.slug==="imeram"?"✓ IGV incluido":"✓ Sin comisiones"}</b>
                <b>{store.slug==="imeram"?"✓ Cotizaciones":"✓ Pedido personalizado"}</b>
                <b>✓ Atención directa</b>
              </div>
            </div>
            <label className="store-search">
              ⌕
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={store.slug==="imeram"?"Buscar productos eléctricos":catalogSearch.text}
              />
            </label>
          </section>
          {audienceTabs.enabled && <AudienceTabs settings={audienceTabs} value={audience} change={(value) => { setAudience(value); setFilter("TODOS"); }} />}
          <nav
            className="category-tabs visual-category-tabs"
            id="categorias"
            aria-label="Categorías"
            style={{
              backgroundColor: categoryBackgroundColor(store.categorySettings) || undefined,
              backgroundImage: categoryBackground(store.categorySettings)
                ? `linear-gradient(#05080d99,#05080d99),url(${optimizedCatalogImage(categoryBackground(store.categorySettings))})`
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            {catalogTypes(audienceProducts, store, currentHero).map((c) => (
              <button
                className={filter === c.key ? "active" : ""}
                onClick={() => setFilter(c.key)}
                key={c.key}
              >
                <span style={{ backgroundColor: c.color || undefined }}>
                  {c.image ? <img src={optimizedCatalogImage(c.image)} alt="" loading="lazy" decoding="async" /> : <i />}
                </span>
                <b>{c.label}</b>
              </button>
            ))}
          </nav>
        </>
      )}
      {store.promoText && (
        <PromoTicker text={store.promoText} settings={promoAppearance} store={store} />
      )}
      <section
        id="coleccion"
        className={`collection-stage collection-motion-${store.collectionMotion} ${collectionVideo ? "has-collection-video" : store.collectionBackgroundImage ? "has-collection-image" : ""}`}
        style={{
          backgroundColor: store.collectionBackgroundColor,
        }}
      >
        {!collectionVideo && store.collectionBackgroundImage && (
          <>
            <img
              className="collection-background-image"
              src={optimizedCatalogImage(store.collectionBackgroundImage)}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
              aria-hidden="true"
            />
            <span className="collection-image-overlay" aria-hidden="true"></span>
          </>
        )}
        {collectionVideo && (
          <>
            <CollectionVideoLayer src={store.collectionBackgroundImage} repeatOnDesktop={repeatedCollectionVideo} />
            <span
              className="collection-video-overlay"
              aria-hidden="true"
            ></span>
          </>
        )}
        <i className="collection-light light-one"></i>
        <i className="collection-light light-two"></i>
        <section className="product-grid">
          {visible.map((p, index) => (
            <StoreProductCard
              key={`${p.id}-${p.image}`}
              product={p}
              isFood={isFood}
              template={activeTemplate}
              priority={index === 0}
              revealOnScroll
              revealDelay={index % 4 * 105}
              open={() => setSelected(p)}
              cartEnabled={cartEnabled}
              addToCart={() => addToCart(p)}
              sizesEnabled={productDisplay.sizesEnabled}
              galleryButtonLabel={productDisplay.galleryButtonLabel}
            />
          ))}
        </section>
        {!visible.length && (
          <div className="empty">
            <b>No encontramos ese modelo</b>
            <span>Prueba con otra búsqueda.</span>
          </div>
        )}
      </section>
      <footer className="store-footer catalog-footer">
        <div className="catalog-footer-inner">
          <div className="catalog-footer-rule" />
          <div className="catalog-footer-center">
            <a className="catalog-footer-brand" href="#top">
              {store.logoUrl ? (
                <img {...imeramLogoProps(store)} src={optimizedCatalogImage(store.logoUrl)} alt={store.name} loading="lazy" />
              ) : !singleCatalog ? (
                <DemoBrand slug={activeTemplate} name={store.name} />
              ) : (
                <>
                  {!isClothing && <i aria-hidden="true" />}
                  <b>{store.name}</b>
                </>
              )}
            </a>
            <p>Tu catálogo abierto las 24 horas</p>
            <nav aria-label="Enlaces del pie de página">
              <a href="#top">Inicio</a>
              <a href="#coleccion">Productos</a>
              <a href="#categorias">Categorías</a>
              <a href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Pedidos</a>
              <a href="/admin">Administrar</a>
            </nav>
          </div>
          <div className="catalog-footer-bottom">
            <span>© {new Date().getFullYear()} {store.name}</span>
            <div className="catalog-footer-socials" aria-label="Redes sociales">
              <a href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><img src="/whatsapp-revolt.svg" alt="" /></a>
              {store.facebook && <a href={socialUrl(store.facebook, "facebook")} target="_blank" rel="noreferrer" aria-label="Facebook"><img src="/social/facebook.svg" alt="" /></a>}
              {store.instagram && <a href={socialUrl(store.instagram, "instagram")} target="_blank" rel="noreferrer" aria-label="Instagram"><img src="/social/instagram.svg" alt="" /></a>}
              {store.locationUrl && <a href={externalUrl(store.locationUrl)} target="_blank" rel="noreferrer" aria-label="Ubicación"><LocationIcon /></a>}
              {store.tiktokUrl && <a href={externalUrl(store.tiktokUrl)} target="_blank" rel="noreferrer" aria-label="TikTok"><TikTokIcon /></a>}
            </div>
          </div>
        </div>
      </footer>
      {selected && (
        <ProductOrderModal
          product={selected}
          store={store}
          template={activeTemplate}
          close={() => setSelected(null)}
        />
      )}
      {cartEnabled && (
        <button className="floating-cart" onClick={() => setCartOpen(true)} aria-label="Abrir carrito">
          🛒 <b>{cart.reduce((total, item) => total + item.quantity, 0)}</b>
        </button>
      )}
      {cartOpen && <CartModal items={cart} store={store} close={() => setCartOpen(false)} change={setCart} />}
    </main>
  );
}

function CollectionVideoLayer({ src, repeatOnDesktop }: { src: string; repeatOnDesktop: boolean }) {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    if (!repeatOnDesktop) return;
    const viewport = window.matchMedia("(min-width: 761px)");
    const update = () => setDesktop(viewport.matches);
    update();
    viewport.addEventListener("change", update);
    return () => viewport.removeEventListener("change", update);
  }, [repeatOnDesktop]);
  const repeated = repeatOnDesktop && desktop;
  return (
    <div className={repeated ? "collection-video-layer collection-video-repeat" : "collection-video-layer collection-video-single"} aria-hidden="true">
      {(repeated ? ["primary", "two", "three"] : ["primary"]).map((copy) => (
        <video key={copy} className={`collection-background-video video-copy-${copy}`} src={src} autoPlay muted loop playsInline preload="metadata" />
      ))}
    </div>
  );
}

function normalizeStore(s: Record<string, unknown>): Store {
  const raw = String(s.template_key || s.templateKey || "ropa");
  const templateKey = (raw in templates ? raw : "ropa") as TemplateKey;
  const d = designDefaults(templateKey),
    h = heroDefaults(templateKey);
  const backgroundColor = String(
    s.background_color || s.backgroundColor || "#050b14",
  );
  const columns = Number(s.mobile_columns ?? s.mobileColumns ?? 1);
  const fontFamily = String(s.font_family || s.fontFamily || d.fontFamily),
    headingFont = String(s.heading_font || s.headingFont || d.headingFont),
    heroFont = String(s.hero_font || s.heroFont || d.headingFont),
    buttonFont = String(s.button_font || s.buttonFont || d.fontFamily);
  return {
    id: Number(s.id || 0),
    templateKey,
    name: String(s.name || "MODO"),
    whatsapp: String(s.whatsapp || "51999999999"),
    whatsappMessage: String(
      s.whatsapp_message ||
        s.whatsappMessage ||
        (templateKey === "ropa"
          ? CLOTHING_WHATSAPP_MESSAGE
          : "Hola, quiero pedir {producto}.\n{opciones}\nPrecio: S/ {precio}\nCatálogo: {catalogo}"),
    ),
    instagram: String(s.instagram || ""),
    facebook: String(s.facebook || ""),
    locationUrl: String(s.location_url || s.locationUrl || ""),
    tiktokUrl: String(s.tiktok_url || s.tiktokUrl || ""),
    slug: String(s.slug || ""),
    accent: String(s.accent || "#168cff"),
    backgroundColor,
    backgroundImage: String(s.background_image || s.backgroundImage || ""),
    collectionBackgroundColor: String(
      s.collection_background_color ||
        s.collectionBackgroundColor ||
        backgroundColor,
    ),
    collectionBackgroundImage: String(
      s.collection_background_image || s.collectionBackgroundImage || "",
    ),
    collectionMotion: String(
      s.collection_motion || s.collectionMotion || "none",
    ),
    collectionOverlayStrength: Number(
      s.collection_overlay_strength ?? s.collectionOverlayStrength ?? 0.35,
    ),
    mobileColumns: columns === 2 ? 2 : 1,
    promoText: String(
      s.promo_text ??
        s.promoText ??
        "🔥 OFERTA ESPECIAL · PIDE HOY POR WHATSAPP · NUEVOS MODELOS DISPONIBLES",
    ),
    categorySettings: String(s.category_settings || s.categorySettings || ""),
    fontFamily,
    headingFont,
    heroFont,
    storeNameFont: String(s.store_name_font || s.storeNameFont || headingFont),
    heroEyebrowFont: String(
      s.hero_eyebrow_font || s.heroEyebrowFont || headingFont,
    ),
    heroHighlightFont: String(
      s.hero_highlight_font || s.heroHighlightFont || headingFont,
    ),
    heroDescriptionFont: String(
      s.hero_description_font || s.heroDescriptionFont || fontFamily,
    ),
    heroCtaFont: String(s.hero_cta_font || s.heroCtaFont || buttonFont),
    productFont: String(s.product_font || s.productFont || d.fontFamily),
    priceFont: String(s.price_font || s.priceFont || d.headingFont),
    buttonFont,
    buttonColor: String(s.button_color || s.buttonColor || d.buttonColor),
    secondaryColor: String(
      s.secondary_color || s.secondaryColor || d.secondaryColor,
    ),
    heroButtonColor: String(
      s.hero_button_color || s.heroButtonColor || d.secondaryColor,
    ),
    buttonStyle: String(s.button_style || s.buttonStyle || "gradient"),
    secondaryButtonStyle: String(
      s.secondary_button_style ||
        s.secondaryButtonStyle ||
        (templateKey === "ropa" ? "ropa" : "glow"),
    ),
    heroButtonStyle: String(s.hero_button_style || s.heroButtonStyle || "splash"),
    textColor: String(s.text_color || s.textColor || d.textColor),
    surfaceColor: String(s.surface_color || s.surfaceColor || d.surfaceColor),
    surfaceStyle: [
      "solid",
      "gradient",
      "glass",
      "media",
      "transparent",
    ].includes(String(s.surface_style || s.surfaceStyle))
      ? String(s.surface_style || s.surfaceStyle)
      : "solid",
    surfaceBackgroundImage: String(
      s.surface_background_image || s.surfaceBackgroundImage || "",
    ),
    overlayStrength: Number(
      s.overlay_strength ?? s.overlayStrength ?? d.overlayStrength,
    ),
    catalogTitle: String(
      s.catalog_title ??
        s.catalogTitle ??
        templates[templateKey].store.catalogTitle,
    ),
    logoUrl: String(s.logo_url || s.logoUrl || ""),
    heroImage: String(s.hero_image || s.heroImage || h.heroImage),
    heroEyebrow: String(s.hero_eyebrow ?? s.heroEyebrow ?? h.heroEyebrow),
    heroDescription: String(
      s.hero_description ?? s.heroDescription ?? h.heroDescription,
    ),
    heroHighlight: String(
      s.hero_highlight ?? s.heroHighlight ?? h.heroHighlight,
    ),
    heroCtaLabel: String(s.hero_cta_label ?? s.heroCtaLabel ?? h.heroCtaLabel),
  };
}

function designDefaults(key: TemplateKey) {
  if (key === "detalles-romanticos")
    return {
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-cormorant)",
      buttonColor: "#25d366",
      secondaryColor: "#ee668d",
      textColor: "#fff7fa",
      surfaceColor: "#3b1725",
      overlayStrength: 0.42,
    };
  if (key === "perfumeria")
    return {
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      buttonColor: "#25d366",
      secondaryColor: "#78aef8",
      textColor: "#f5f9ff",
      surfaceColor: "#09182b",
      overlayStrength: 0.44,
    };
  if (key === "postres")
    return {
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      buttonColor: "#25d366",
      secondaryColor: "#e7829e",
      textColor: "#fff8f8",
      surfaceColor: "#3b2025",
      overlayStrength: 0.38,
    };
  if (key === "restaurantes")
    return {
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      buttonColor: "#25d366",
      secondaryColor: "#d6a85f",
      textColor: "#fffaf0",
      surfaceColor: "#101c17",
      overlayStrength: 0.48,
    };
  if (key === "comida-rapida")
    return {
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-space)",
      buttonColor: "#25d366",
      secondaryColor: "#ffcf24",
      textColor: "#ffffff",
      surfaceColor: "#250d09",
      overlayStrength: 0.42,
    };
  if (key === "mujer" || key === "zapatos-mujer")
    return {
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      buttonColor: "#25d366",
      secondaryColor: "#ff74a6",
      textColor: "#fff7fb",
      surfaceColor: "#351826",
      overlayStrength: 0.42,
    };
  if (key === "accesorios")
    return {
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-cormorant)",
      buttonColor: "#25d366",
      secondaryColor: "#ff74a6",
      textColor: "#fff7fb",
      surfaceColor: "#351826",
      overlayStrength: 0.38,
    };
  return {
    fontFamily: "var(--font-outfit)",
    headingFont: "var(--font-space)",
    buttonColor: "#25d366",
    secondaryColor: "#8fa7ff",
    textColor: "#ffffff",
    surfaceColor: "#10131c",
    overlayStrength: 0.56,
  };
}
function heroDefaults(key: TemplateKey) {
  if (isGeneratedBusinessKey(key))
    return generatedBusinessHeroDefaults[key];
  if (key === "restaurantes")
    return {
      heroImage:
        "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1800&q=88",
      heroEyebrow: "SABORES DE AUTOR",
      heroDescription: "Una experiencia especial, preparada para disfrutar.",
      heroHighlight: "RESERVA Y PIDE",
      heroCtaLabel: "Ver la carta",
    };
  if (key === "comida-rapida")
    return {
      heroImage:
        "https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=1800&q=88",
      heroEyebrow: "ANTOJO DEL DÍA",
      heroDescription: "Combos irresistibles, listos para pedir sin esperar.",
      heroHighlight: "RÁPIDO Y DELICIOSO",
      heroCtaLabel: "Ver el menú",
    };
  if (key === "mujer")
    return {
      heroImage:
        "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&q=88",
      heroEyebrow: "NUEVA TEMPORADA",
      heroDescription: "Prendas que celebran tu estilo y tu personalidad.",
      heroHighlight: "2026",
      heroCtaLabel: "Ver colección",
    };
  if (key === "zapatos-mujer")
    return {
      heroImage:
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1800&q=88",
      heroEyebrow: "NUEVA TEMPORADA",
      heroDescription:
        "Tacones, zapatillas, botines y sandalias para vender por WhatsApp.",
      heroHighlight: "2026",
      heroCtaLabel: "Ver zapatos",
    };
  if (key === "accesorios")
    return {
      heroImage:
        "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=1800&q=88",
      heroEyebrow: "DETALLES ÚNICOS",
      heroDescription: "Accesorios elegidos para transformar cada look.",
      heroHighlight: "NUEVOS FAVORITOS",
      heroCtaLabel: "Descubrir accesorios",
    };
  return {
    heroImage:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=88",
    heroEyebrow: "NUEVA TEMPORADA",
    heroDescription: "Estilo, comodidad y tendencia en cada prenda.",
    heroHighlight: "2026",
    heroCtaLabel: "Ver colección",
  };
}
function contrastText(color: string) {
  const hex = color.replace("#", "");
  if (hex.length !== 6) return "#ffffff";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#151515" : "#ffffff";
}
function socialUrl(value: string, network: "instagram" | "facebook") {
  const clean = value.trim();
  if (!clean) return "";
  if (/^https?:\/\//i.test(clean)) return clean;
  const handle = clean.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
  return network === "instagram"
    ? `https://instagram.com/${handle}`
    : `https://facebook.com/${handle}`;
}
function externalUrl(value: string) {
  const clean = value.trim();
  if (!clean) return "";
  return /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
}
function InstagramIcon() {
  return <img src="/social/instagram.svg" alt="" aria-hidden="true" />;
}
function FacebookIcon() {
  return <img src="/social/facebook.svg" alt="" aria-hidden="true" />;
}
function LocationIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="9" r="2.3" fill="currentColor" /></svg>;
}
function TikTokIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3h3c.3 1.8 1.4 3 3.1 3.5v3a8.2 8.2 0 0 1-3.1-1v6.1a5.4 5.4 0 1 1-4.7-5.3v3.1a2.3 2.3 0 1 0 1.7 2.2V3Z" fill="currentColor" /></svg>;
}
function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l5.3-1.3A9.5 9.5 0 1 0 12 2Zm0 17.2a7.7 7.7 0 0 1-3.9-1.1l-.4-.2-3.1.8.8-3-.2-.4A7.7 7.7 0 1 1 12 19.2Zm4.2-5.8c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-1.4-.7-2.4-1.3-3.3-2.9-.2-.3.2-.4.6-1 .1-.2.1-.4 0-.5l-.7-1.7c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.8.9-1.1 2-.3 3.8 1.5 3.5 4.3 4.8 6.9 5.5.7.2 1.4.2 1.9.1.6-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.2-.2-.4-.3-.7-.4Z" />
    </svg>
  );
}
function SocialLinks({ store }: { store: Store }) {
  const instagram = socialUrl(store.instagram, "instagram"),
    facebook = socialUrl(store.facebook, "facebook"),
    location = externalUrl(store.locationUrl),
    tiktok = externalUrl(store.tiktokUrl);
  if (!instagram && !facebook && !location && !tiktok) return null;
  return (
    <nav className="store-social-links" aria-label="Redes sociales">
      {instagram && (
        <a
          href={instagram}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
        >
          <InstagramIcon />
          <span>Instagram</span>
        </a>
      )}
      {facebook && (
        <a
          href={facebook}
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook"
        >
          <FacebookIcon />
          <span>Facebook</span>
        </a>
      )}
      {location && (
        <a href={location} target="_blank" rel="noreferrer" aria-label="Ubicación">
          <LocationIcon />
          <span>Ubicación</span>
        </a>
      )}
      {tiktok && (
        <a href={tiktok} target="_blank" rel="noreferrer" aria-label="TikTok">
          <TikTokIcon />
          <span>TikTok</span>
        </a>
      )}
    </nav>
  );
}
function isVideoMedia(url: string) {
  return (
    /(?:\.mp4)(?:$|[?#])/i.test(url) ||
    (url.includes("/api/media/") && url.toLowerCase().includes(".mp4"))
  );
}
function PromoTicker({ text, settings, store }: { text: string; settings: PromoSettings; store: Store }) {
  return (
    <aside
      className="promo-ticker"
      aria-label="Promoción"
      style={{ "--promo-bg": settings.background, "--promo-font": settings.font, "--promo-weight": settings.weight, "--promo-height": `${settings.height}px` } as React.CSSProperties}
    >
      <div>
        <span>{text}</span>
        <i>✦</i>
        <span aria-hidden="true">{text}</span>
        <i aria-hidden="true">✦</i>
      </div>
    </aside>
  );
}
function catalogPath(key: TemplateKey) {
  return `/${key}`;
}
async function isHorizontalHeroFile(file: File) {
  const source = URL.createObjectURL(file);
  try {
    if (file.type.startsWith("video/")) {
      return await new Promise<boolean>((resolve) => {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.onloadedmetadata = () => resolve(video.videoWidth > video.videoHeight);
        video.onerror = () => resolve(false);
        video.src = source;
      });
    }
    return await new Promise<boolean>((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image.naturalWidth > image.naturalHeight);
      image.onerror = () => resolve(false);
      image.src = source;
    });
  } finally {
    URL.revokeObjectURL(source);
  }
}
async function horizontalHeroFiles(files: File[]) {
  const accepted: File[] = [];
  for (const file of files) {
    if (await isHorizontalHeroFile(file)) accepted.push(file);
  }
  return accepted;
}
const horizontalHeroMessage =
  "El carrusel solo admite imágenes o videos horizontales. Los archivos verticales o cuadrados no se agregaron.";
type CatalogType = { key: string; label: string; image: string; color?: string };
type HomeLayoutSettings = {
  heroSize: "compact" | "normal" | "large";
  hidden: string[];
};
type VisualEffectsSettings = {
  card3d: boolean;
  productSparkles: boolean;
  heroReveal: boolean;
};
type PromoSettings = {
  font: string;
  weight: number;
  height: number;
  background: string;
  buttonEnabled: boolean;
  buttonLabel: string;
  network: "instagram" | "facebook" | "whatsapp";
};
type HeroColorSettings = {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  logoStripBackground: string;
  logoGlow: boolean;
  textBackdrop: boolean;
};
function heroColorSettings(value: string, store: Store): HeroColorSettings {
  const item = parseCategorySettings(value).find((entry) => entry.key === "__HERO_COLORS__");
  try {
    const saved = JSON.parse(item?.image || "{}");
    return {
      eyebrow: String(saved.eyebrow || store.accent),
      title: String(saved.title || store.textColor),
      highlight: String(saved.highlight || store.accent),
      description: String(saved.description || store.textColor),
      logoStripBackground: String(saved.logoStripBackground || store.backgroundColor),
      logoGlow: saved.logoGlow === true,
      textBackdrop: typeof saved.textBackdrop === "boolean" ? saved.textBackdrop : demoCoverTextBackdrop(store.slug),
    };
  } catch {
    return { eyebrow: store.accent, title: store.textColor, highlight: store.accent, description: store.textColor, logoStripBackground: store.backgroundColor, logoGlow: false, textBackdrop: demoCoverTextBackdrop(store.slug) };
  }
}
function setHeroColorSettings(value: string, settings: HeroColorSettings) {
  let items: CatalogType[] = [];
  try { const parsed = JSON.parse(value || "[]"); if (Array.isArray(parsed)) items = parsed; } catch {}
  return JSON.stringify([
    { key: "__HERO_COLORS__", label: "", image: JSON.stringify(settings), color: "" },
    ...items.filter((item) => item?.key !== "__HERO_COLORS__"),
  ]);
}
function promoSettings(value: string): PromoSettings {
  const item = parseCategorySettings(value).find((entry) => entry.key === "__PROMO_SETTINGS__");
  try {
    const saved = JSON.parse(item?.image || "{}");
    return {
      font: String(saved.font || "Outfit"),
      weight: Number(saved.weight || 800),
      height: Number(saved.height || 38),
      background: String(saved.background || "#050505"),
      buttonEnabled: Boolean(saved.buttonEnabled),
      buttonLabel: String(saved.buttonLabel || "Ver red social"),
      network: ["instagram", "facebook", "whatsapp"].includes(saved.network)
        ? saved.network
        : "instagram",
    };
  } catch {
    return { font: "Outfit", weight: 800, height: 38, background: "#050505", buttonEnabled: false, buttonLabel: "Ver red social", network: "instagram" };
  }
}
function setPromoSettings(value: string, settings: PromoSettings) {
  let items: CatalogType[] = [];
  try { const parsed = JSON.parse(value || "[]"); if (Array.isArray(parsed)) items = parsed; } catch {}
  return JSON.stringify([
    ...items.filter((item) => item?.key !== "__PROMO_SETTINGS__"),
    { key: "__PROMO_SETTINGS__", label: "", image: JSON.stringify(settings), color: "" },
  ]);
}
function homeLayoutSettings(value: string): HomeLayoutSettings {
  const item = parseCategorySettings(value).find(
    (entry) => entry.key === "__HOME_LAYOUT__",
  );
  const heroSize = ["compact", "normal", "large"].includes(item?.label || "")
    ? (item!.label as HomeLayoutSettings["heroSize"])
    : "normal";
  return {
    heroSize,
    hidden: String(item?.image || "")
      .split(",")
      .filter((key) => ["hero", "promo", "categories", "footer"].includes(key)),
  };
}
function setHomeLayoutSettings(
  value: string,
  settings: HomeLayoutSettings,
) {
  let items: CatalogType[] = [];
  try {
    const parsed = JSON.parse(value || "[]");
    if (Array.isArray(parsed)) items = parsed;
  } catch {}
  return JSON.stringify([
    ...items.filter((item) => item?.key !== "__HOME_LAYOUT__"),
    {
      key: "__HOME_LAYOUT__",
      label: settings.heroSize,
      image: settings.hidden.join(","),
      color: "",
    },
  ]);
}
function visualEffectsSettings(
  value: string,
  template: TemplateKey,
): VisualEffectsSettings {
  const item = parseCategorySettings(value).find(
    (entry) => entry.key === "__VISUAL_EFFECTS__",
  );
  try {
    const saved = JSON.parse(item?.image || "{}");
    return {
      card3d: saved.card3d !== false,
      productSparkles:
        typeof saved.productSparkles === "boolean"
          ? saved.productSparkles
          : template === "zapatos-mujer" || template === "detalles-romanticos",
      heroReveal: saved.heroReveal !== false,
    };
  } catch {
    return {
      card3d: true,
      productSparkles:
        template === "zapatos-mujer" || template === "detalles-romanticos",
      heroReveal: true,
    };
  }
}
function setVisualEffectsSettings(
  value: string,
  settings: VisualEffectsSettings,
) {
  let items: CatalogType[] = [];
  try {
    const parsed = JSON.parse(value || "[]");
    if (Array.isArray(parsed)) items = parsed;
  } catch {}
  return JSON.stringify([
    ...items.filter((item) => item?.key !== "__VISUAL_EFFECTS__"),
    {
      key: "__VISUAL_EFFECTS__",
      label: "",
      image: JSON.stringify(settings),
      color: "",
    },
  ]);
}
function parseCategorySettings(value: string): CatalogType[] {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed)
      ? parsed
          .filter((item) => item && typeof item.key === "string")
          .map((item) => ({
            key: item.key,
            label: String(item.label || clothingCategoryLabel(item.key)),
            image: String(item.image || ""),
            color: String(item.color || ""),
          }))
      : [];
  } catch {
    return [];
  }
}
function catalogTypes(products: Product[], store: Store, heroImage: string) {
  const saved = parseCategorySettings(store.categorySettings).filter(
    (item) => !item.key.startsWith("__"),
  );
  const productCategories = [...new Set(products.map((p) => p.category))];
  const base = ["TODOS", ...productCategories];
  const configured = saved.length
    ? saved
    : base.map((key) => ({ key, label: clothingCategoryLabel(key), image: "", color: "" }));
  return configured.map((item) => {
    const key = item.key;
    const fallback =
      key === "TODOS"
        ? isVideoMedia(heroImage)
          ? products.find((p) => p.active && p.image)?.image || ""
          : heroImage
        : products.find((p) => p.category === key && p.active)?.image || "";
    return {
      key,
      label: item.label || clothingCategoryLabel(key),
      image: item.image || fallback,
      color: item.color || "",
    };
  });
}
function stringifyCategorySettings(
  items: CatalogType[],
  categoryBackgroundImage = "",
  categoryBackgroundColorValue = "",
  previousValue = "",
) {
  const specialSettings = parseCategorySettings(previousValue).filter(
    (item) => item.key.startsWith("__") && item.key !== "__CATEGORY_BACKGROUND__",
  );
  return JSON.stringify(
    items.filter((item) => item.key !== "__CATEGORY_BACKGROUND__").map((item) => ({
      key: item.key.trim().toUpperCase() || "NUEVO",
      label: item.label.trim() || clothingCategoryLabel(item.key),
      image: item.image.trim(),
      color: item.color || "",
    })).concat(categoryBackgroundImage || categoryBackgroundColorValue ? [{
      key: "__CATEGORY_BACKGROUND__",
      label: "",
      image: categoryBackgroundImage,
      color: categoryBackgroundColorValue,
    }] : []).concat(specialSettings),
  );
}
type AudienceTabsSettings = { enabled:boolean; allLabel:string; menLabel:string; womenLabel:string; womenAccent:string; womenBackground:string; womenText:string };
function audienceTabsSettings(value:string):AudienceTabsSettings {
  const item=parseCategorySettings(value).find((entry)=>entry.key==="__AUDIENCE_TABS__");
  try { const saved=JSON.parse(item?.image||"{}"); return {enabled:item?.label==="on",allLabel:String(saved.allLabel||"TODOS"),menLabel:String(saved.menLabel||"HOMBRE"),womenLabel:String(saved.womenLabel||"MUJER"),womenAccent:"#f20b73",womenBackground:"#fff7fb",womenText:"#f20b73"}; }
  catch { return {enabled:false,allLabel:"TODOS",menLabel:"HOMBRE",womenLabel:"MUJER",womenAccent:"#f20b73",womenBackground:"#fff7fb",womenText:"#f20b73"}; }
}
function setAudienceTabsSettings(value:string,settings:AudienceTabsSettings){let items:CatalogType[]=[];try{const parsed=JSON.parse(value||"[]");if(Array.isArray(parsed))items=parsed}catch{}const fixed={...settings,womenAccent:"#f20b73",womenBackground:"#fff7fb",womenText:"#f20b73"};return JSON.stringify([...items.filter((item)=>item?.key!=="__AUDIENCE_TABS__"),{key:"__AUDIENCE_TABS__",label:fixed.enabled?"on":"off",image:JSON.stringify(fixed),color:""}])}
function AudienceTabs({settings,value,change}:{settings:AudienceTabsSettings;value:"all"|"men"|"women";change:(value:"all"|"men"|"women")=>void}){return <nav className={`audience-tabs audience-${value}`} aria-label="Tipo de público" style={{"--women-accent":settings.womenAccent,"--women-background":settings.womenBackground,"--women-text":settings.womenText} as React.CSSProperties}><button type="button" className={value==="all"?"active":""} onClick={()=>change("all")}>{settings.allLabel}</button><button type="button" className={value==="men"?"active":""} onClick={()=>change("men")}>{settings.menLabel}</button><button type="button" className={value==="women"?"active women":""} onClick={()=>change("women")}>{settings.womenLabel}</button></nav>}
function cartSettings(value: string) {
  const item = parseCategorySettings(value).find((entry) => entry.key === "__CART_SETTINGS__");
  return { enabled: item?.label === "on" };
}
function setCartSettings(value: string, enabled: boolean) {
  let items: CatalogType[] = [];
  try { const parsed = JSON.parse(value || "[]"); if (Array.isArray(parsed)) items = parsed; } catch {}
  return JSON.stringify([...items.filter((item) => item?.key !== "__CART_SETTINGS__"), { key: "__CART_SETTINGS__", label: enabled ? "on" : "off", image: "", color: "" }]);
}
function categoryBackground(value: string) {
  return parseCategorySettings(value).find((item) => item.key === "__CATEGORY_BACKGROUND__")?.image || "";
}
function categoryBackgroundColor(value: string) {
  return parseCategorySettings(value).find((item) => item.key === "__CATEGORY_BACKGROUND__")?.color || "";
}

function ProductMedia({ src, alt, className, controls = false, autoPlay = false, loading, decoding }: {
  src: string; alt: string; className?: string; controls?: boolean; autoPlay?: boolean;
  loading?: "lazy" | "eager"; decoding?: "async" | "sync" | "auto";
}) {
  return isVideoMedia(src)
    ? <video className={className} src={src} aria-label={alt || "Video del producto"} controls={controls} autoPlay={autoPlay} muted playsInline loop preload="metadata" />
    : <img className={className} src={optimizedCatalogImage(src)} alt={alt} loading={loading} decoding={decoding} />;
}
function searchSettings(value: string, template: TemplateKey) {
  const item = parseCategorySettings(value).find((entry) => entry.key === "__SEARCH_SETTINGS__");
  const fallback = template === "zapatos-mujer"
    ? "Buscar zapato..."
    : template === "ropa" || template === "mujer"
      ? "Buscar prenda..."
      : template === "restaurantes" || template === "comida-rapida"
        ? "Buscar plato..."
        : "Buscar modelo...";
  return {
    text: item?.label?.trim() || fallback,
    color: /^#[0-9a-f]{6}$/i.test(item?.color || "") ? String(item?.color) : "#9aa5b5",
  };
}
function setSearchSettings(value: string, settings: { text: string; color: string }) {
  let items: CatalogType[] = [];
  try { const parsed = JSON.parse(value || "[]"); if (Array.isArray(parsed)) items = parsed; } catch {}
  return JSON.stringify([
    ...items.filter((item) => item?.key !== "__SEARCH_SETTINGS__"),
    { key: "__SEARCH_SETTINGS__", label: settings.text.slice(0, 80), image: "", color: settings.color },
  ]);
}

function StoreProductCard({
  product,
  isFood,
  template,
  priority = false,
  revealOnScroll = false,
  revealDelay = 0,
  open,
  cartEnabled,
  addToCart,
  sizesEnabled,
  galleryButtonLabel,
}: {
  product: Product;
  isFood: boolean;
  template: TemplateKey;
  priority?: boolean;
  revealOnScroll?: boolean;
  revealDelay?: number;
  open: () => void;
  cartEnabled: boolean;
  addToCart: () => void;
  sizesEnabled: boolean;
  galleryButtonLabel: string;
}) {
  const colorGroup = product.options?.find((group) => group.name.toLowerCase().includes("color"));
  const colorLabels = template === "ropa"
    ? Array.from(new Set((colorGroup?.values || []).map(optionLabel)))
    : [];
  const [cardColor, setCardColor] = useState(colorLabels[0] || "");
  const cardRef = useRef<HTMLElement>(null);
  const [cardVisible, setCardVisible] = useState(false);
  const activeCardColor = colorLabels.includes(cardColor) ? cardColor : colorLabels[0] || "";
  const colorGallery = (colorGroup?.values || [])
    .filter((value) => optionLabel(value) === activeCardColor && parseOptionValue(value).image)
    .map((value) => ({ label: activeCardColor, image: parseOptionValue(value).image }));
  const gallery = template === "ropa"
    ? colorGallery.length ? colorGallery : [{ label: "Foto principal", image: product.image }]
    : productGallery(product);
  const thumbGallery = template === "ropa"
    ? colorLabels.map((label) => {
        const first = (colorGroup?.values || []).find(
          (value) => optionLabel(value) === label && parseOptionValue(value).image,
        );
        return { label, image: parseOptionValue(first || "").image };
      }).filter((item) => item.image)
    : gallery;
  const [preview, setPreview] = useState(product.image);
  useEffect(() => {
    setPreview(gallery[0]?.image || product.image);
  }, [product.id, activeCardColor, gallery.map((item) => item.image).join("|")]);
  useEffect(() => {
    if (!cardVisible || gallery.length < 2 || gallery.some(item => isVideoMedia(item.image))) return;
    const timer = setInterval(
      () =>
        setPreview(
          (current) =>
            gallery[
              (Math.max(
                0,
                gallery.findIndex((item) => item.image === current),
              ) +
                1) %
                gallery.length
            ].image,
        ),
      5200,
    );
    return () => clearInterval(timer);
  }, [product.id, activeCardColor, cardVisible, gallery.map((item) => item.image).join("|")]);
  useEffect(() => {
    if (!cardVisible || gallery.length < 2) return;
    const currentIndex = Math.max(0, gallery.findIndex((item) => item.image === preview));
    prioritizeImage(gallery[(currentIndex + 1) % gallery.length]?.image || "");
  }, [cardVisible, preview, gallery.map((item) => item.image).join("|")]);
  useEffect(() => {
    const card = cardRef.current;
    if (!card || !("IntersectionObserver" in window)) {
      setCardVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setCardVisible(entry.isIntersecting),
      { rootMargin: "180px" },
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const card = cardRef.current;
    if (!card || !revealOnScroll || !("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only hide cards that start below the fold. They reveal once, in sequence.
    if (card.getBoundingClientRect().top < window.innerHeight - 24) return;
    card.dataset.scrollReveal = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      card.dataset.scrollReveal = "shown";
    }, { threshold: 0.08, rootMargin: "0px 0px -24px" });
    observer.observe(card);
    return () => {
      observer.disconnect();
      delete card.dataset.scrollReveal;
    };
  }, [revealOnScroll]);
  const tiltCard = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--card-ry", `${(x * 8).toFixed(2)}deg`);
    card.style.setProperty("--card-rx", `${(-y * 8).toFixed(2)}deg`);
  };
  const resetCardTilt = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty("--card-rx");
    event.currentTarget.style.removeProperty("--card-ry");
  };
  return (
    <article
      ref={cardRef}
      className="store-product"
      style={revealOnScroll ? { "--product-reveal-delay": `${revealDelay}ms` } as React.CSSProperties : undefined}
      onPointerMove={tiltCard}
      onPointerLeave={resetCardTilt}
    >
      <div className="store-photo clickable-product-photo" onClick={open} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") open(); }} aria-label={`Ver opciones de ${product.name}`}>
        <span className="product-photo-blur" aria-hidden="true" style={{ backgroundImage: `url(${optimizedCatalogImage(preview)})` }} />
        <ProductMedia
          className="catalog-gallery-media"
          src={preview}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
        {isFood && <b className="fresh-badge">PREPARADO AL MOMENTO</b>}
        {thumbGallery.length > 1 && (
          <div className="card-photo-thumbs">
            {thumbGallery.map((item, index) => (
              <button
                type="button"
                className={template === "ropa" ? activeCardColor === item.label ? "active" : "" : preview === item.image ? "active" : ""}
                key={`${item.label}-${item.image}`}
                onClick={(event) => {
                  event.stopPropagation();
                  if (template === "ropa") setCardColor(item.label);
                  setPreview(item.image);
                }}
                title={template === "ropa" ? item.label : `Color ${index + 1}`}
              >
                <ProductMedia
                  src={item.image}
                  alt={`Color ${index + 1} de ${product.name}`}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            ))}
          </div>
        )}
      </div>
      {isFood ? (
        <div className="food-options-strip">
          <div>
            <span>PERSONALIZA TU PEDIDO</span>
            <b>
              {template === "restaurantes"
                ? "Punto · Guarnición · Extras"
                : "Tamaño · Combo · Salsas"}
            </b>
          </div>
          <button onClick={open}>
            Ver opciones <b>→</b>
          </button>
        </div>
      ) : template === "ropa" ? (
        <div className="photo-gallery-strip">
          <button onClick={open}>
            {galleryButtonLabel} <b>→</b>
          </button>
        </div>
      ) : (
        <div className="colors">
          {productColorNames(product, template)
            .slice(0, 3)
            .map((color) => (
              <i
                key={color}
                title={optionLabel(color)}
                style={{ background: colorSwatch(color) }}
              ></i>
            ))}
          <button onClick={open}>
            Ver opciones <b>→</b>
          </button>
        </div>
      )}
      <div className="store-product-info">
        <small>{product.category}</small>
        <h2>{product.name}</h2>
        {!!product.description?.trim() && <p>
          <b>{isFood ? "INCLUYE" : "DETALLES"}</b>
          {product.description}
        </p>}
        {(() => {
          const sizes = product.options?.find((group) => group.name.toLowerCase().includes("talla"))?.values || [];
          return sizesEnabled && sizes.length ? <div className="preview-sizes" aria-label="Tallas disponibles">
            <small>TALLAS</small>
            <div>{sizes.map((size) => <span key={size}>{optionLabel(size)}</span>)}</div>
          </div> : null;
        })()}
        {product.price > 0 && <div className="store-price">
          <strong>S/ {product.price}</strong>
          {product.oldPrice > product.price && <del>S/ {product.oldPrice}</del>}
        </div>}
        {isFood ? (
          <button className="configure-order" onClick={open}>
            ✦ ELEGIR OPCIONES Y PEDIR
          </button>
        ) : (
          <button className="whatsapp-glow" onClick={open}>
            <img src={template === "ropa" ? "/whatsapp-revolt.svg" : "/whatsapp.png"} alt="" />
            <span>PEDIR POR WHATSAPP</span>
          </button>
        )}
        {cartEnabled && <button className="add-cart-button" onClick={addToCart}>🛒 AGREGAR AL CARRITO</button>}
      </div>
    </article>
  );
}

function CartModal({ items, store, close, change }: { items: CartItem[]; store: Store; close: () => void; change: (items: CartItem[]) => void }) {
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const message = `Hola, quiero pedir:\n${items.map((item) => `${item.quantity} x ${item.product.name} - S/ ${item.product.price * item.quantity}`).join("\n")}\nTotal: S/ ${total.toFixed(2)}`;
  return <div className="cart-modal-bg" role="dialog" aria-modal="true">
    <div className="order-backdrop" onClick={close} aria-hidden="true" />
    <aside className="cart-panel">
      <button className="order-close" onClick={close}>×</button>
      <h2>Tu carrito</h2>
      {!items.length && <p>Tu carrito está vacío.</p>}
      {items.map((item) => <div className="cart-row" key={item.product.id}>
        <ProductMedia src={item.product.image} alt="" /><span><b>{item.product.name}</b><small>S/ {item.product.price}</small></span>
        <button onClick={() => change(items.map((entry) => entry.product.id === item.product.id ? { ...entry, quantity: Math.max(1, entry.quantity - 1) } : entry))}>−</button>
        <b>{item.quantity}</b>
        <button onClick={() => change(items.map((entry) => entry.product.id === item.product.id ? { ...entry, quantity: entry.quantity + 1 } : entry))}>+</button>
        <button className="cart-remove" onClick={() => change(items.filter((entry) => entry.product.id !== item.product.id))}>×</button>
      </div>)}
      <strong className="cart-total">Total: S/ {total.toFixed(2)}</strong>
      {!!items.length && <a className="whatsapp-glow" href={whatsappOrderUrl(store.whatsapp, message)} target="_blank" rel="noreferrer"><img src="/whatsapp.png" alt="" /><span>FINALIZAR POR WHATSAPP</span></a>}
      {store.slug === "imeram" && items.length > 0 && <a style={{display:"block",padding:14,textAlign:"center",background:"#095aca",color:"white",borderRadius:10}} target="_blank" rel="noreferrer" href={whatsappOrderUrl(store.whatsapp, "Hola, solicito una cotización de:\n" + items.map(({product,quantity}) => quantity + " × " + product.name).join("\n"))}>Solicitar cotización</a>}
    </aside>
  </div>;
}

function AdminProductGallery({ product }: { product: Product }) {
  const gallery = productGallery(product),
    [preview, setPreview] = useState(gallery[0]?.image || product.image);
  return (
    <div className="admin-product-gallery">
      <ProductMedia className="admin-gallery-main" src={preview} alt={product.name} controls />
      {gallery.length > 1 && (
        <div className="admin-gallery-thumbs">
          {gallery.map((item, index) => (
            <button
              type="button"
              className={preview === item.image ? "active" : ""}
              key={`${item.image}-${index}`}
              onClick={() => setPreview(item.image)}
              title={`Color ${index + 1}`}
            >
              <ProductMedia src={item.image} alt={`Archivo ${index + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductOrderModal({
  product,
  store,
  template,
  close,
}: {
  product: Product;
  store: Store;
  template: TemplateKey;
  close: () => void;
}) {
  const food = template === "restaurantes" || template === "comida-rapida";
  const sizesEnabled = productDisplaySettings(store.categorySettings).sizesEnabled;
  const fallback: OptionGroup[] =
    template === "restaurantes"
      ? [
          { name: "Presentación", values: ["Clásico", "Generoso"] },
          {
            name: "Acompañamiento",
            values: ["Papas doradas", "Ensalada", "Arroz"],
          },
          {
            name: "Extras",
            values: ["Sin extras", "Huevo + S/ 3", "Salsa extra + S/ 2"],
          },
        ]
      : template === "comida-rapida"
        ? [
            { name: "Tamaño", values: ["Personal", "Mediano", "Grande"] },
            {
              name: "Combo",
              values: ["Solo producto", "Con papas", "Papas + bebida"],
            },
            {
              name: "Extras",
              values: ["Sin extras", "Queso + S/ 3", "Bebida + S/ 5"],
            },
          ]
        : template === "accesorios"
          ? [{ name: "Color", values: ["Rosa", "Dorado", "Negro"] }]
          : [
              { name: "Color", values: ["Negro", "Beige", "Rosa"] },
              { name: "Talla", values: ["S", "M", "L"] },
            ];
  const rawGroups = product.options?.length ? product.options : fallback;
  const groups = sizesEnabled
    ? rawGroups
    : rawGroups.filter((group) => !group.name.toLowerCase().includes("talla"));
  const colorGroup = groups.find((group) =>
    group.name.toLowerCase().includes("color"),
  );
  const [choices, setChoices] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      groups.map((g) => [g.name, g.values[0] || "Sin selección"]),
    ),
  );
  const [galleryPreview, setGalleryPreview] = useState(product.image);
  const [showColorVideo, setShowColorVideo] = useState(false);
  const [galleryFading, setGalleryFading] = useState(false);
  const [imageFullscreen, setImageFullscreen] = useState(false);
  const galleryTransitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeStartX = useRef<number | null>(null);
  const selectedColor = colorGroup ? choices[colorGroup.name] : "";
  const selectedColorLabel = optionLabel(selectedColor || "");
  const uniqueColorValues = colorGroup
    ? Array.from(new Set(colorGroup.values.map(optionLabel))).map((label) =>
        colorGroup.values.find((value) => optionLabel(value) === label && parseOptionValue(value).image)
          || colorGroup.values.find((value) => optionLabel(value) === label)
          || label,
      )
    : [];
  const colorPhotos = colorGroup?.values.filter(
    (value) =>
      parseOptionValue(value).image && optionLabel(value) === selectedColorLabel,
  ) || [];
  const selectedColorGallery = colorPhotos.map((value) => {
    const parsed = parseOptionValue(value);
    return { label: parsed.label, image: parsed.image, value };
  });
  const selectedColorVideo = colorGroup?.values
    .map(parseOptionValue)
    .find((value) => value.label === selectedColorLabel && value.video)?.video || "";
  const selectedStillImage = selectedColorGallery[0]?.image || parseOptionValue(selectedColor || "").image || product.image;
  const displayImage = showColorVideo && selectedColorVideo ? selectedColorVideo : galleryPreview || selectedStillImage;
  const visibleGallery = template === "ropa"
    ? uniqueColorValues.map((value) => {
        const label = optionLabel(value);
        const first = colorGroup?.values.find(
          (candidate) => optionLabel(candidate) === label && parseOptionValue(candidate).image,
        ) || value;
        const parsed = parseOptionValue(first);
        return { label, image: parsed.image, value };
      }).filter((item) => item.image)
    : selectedColorGallery;
  const transitionPreview = (next: string) => {
    if (!next || next === galleryPreview) return;
    const commit = () => {
      setGalleryFading(true);
      if (galleryTransitionTimer.current) clearTimeout(galleryTransitionTimer.current);
      galleryTransitionTimer.current = setTimeout(() => {
        setGalleryPreview(next);
        requestAnimationFrame(() => requestAnimationFrame(() => setGalleryFading(false)));
      }, 120);
    };
    if (isVideoMedia(next)) return commit();
    const image = new Image();
    image.onload = commit;
    image.onerror = commit;
    image.src = optimizedCatalogImage(next);
    if (image.complete) commit();
  };
  const rotateGallery = (step: number) => {
    if (selectedColorGallery.length < 2) return;
    const index = Math.max(0, selectedColorGallery.findIndex((item) => item.image === galleryPreview));
    transitionPreview(selectedColorGallery[(index + step + selectedColorGallery.length) % selectedColorGallery.length].image);
  };
  useEffect(() => () => { if (galleryTransitionTimer.current) clearTimeout(galleryTransitionTimer.current); }, []);
  useEffect(() => {
    transitionPreview(selectedStillImage);
    setShowColorVideo(false);
  }, [product.id, selectedColorLabel, selectedStillImage]);
  useEffect(() => {
    if (!selectedColorVideo) { setShowColorVideo(false); return; }
    const timer = setInterval(() => setShowColorVideo((current) => !current), 4200);
    return () => clearInterval(timer);
  }, [selectedColorVideo, selectedColorLabel]);
  useEffect(() => {
    if (template !== "ropa" || selectedColorGallery.length < 2 || selectedColorGallery.some((item) => isVideoMedia(item.image))) return;
    const timer = setInterval(() => rotateGallery(1), 5200);
    return () => clearInterval(timer);
  }, [template, selectedColorLabel, selectedColorGallery.map((item) => item.image).join("|")]);
  const visibleGroups =
    template === "ropa"
      ? groups.map((group) =>
          group.name.toLowerCase().includes("color")
            ? { ...group, values: uniqueColorValues }
            : group,
        )
      : groups;
  const details = visibleGroups
    .map((g) => `${g.name}: ${optionLabel(choices[g.name] || "Sin selección")}`)
    .join("\n");
  const fallbackMessage = `Hola, quiero pedir {producto}.\n{opciones}\nPrecio: S/ {precio}\nCatálogo: {catalogo}`;
  const sizeGroup = visibleGroups.find((group) =>
    group.name.toLowerCase().includes("talla"),
  );
  const selectedSize = sizeGroup
    ? optionLabel(choices[sizeGroup.name] || "Sin selección")
    : "Sin selección";
  const catalogUrl = readableCatalogUrl(template);
  const clothingFallback = sizesEnabled
    ? CLOTHING_WHATSAPP_MESSAGE
    : "Hola 👋🔥 quiero pedir {producto}. ✅\nDeseo confirmar disponibilidad y realizar mi compra.\nCatálogo: {catalogo}";
  const rawMessage =
    product.whatsappMessage?.trim() ||
    store.whatsappMessage?.trim() ||
    (template === "ropa" ? clothingFallback : fallbackMessage);
  const messageTemplate = product.price > 0
    ? rawMessage
    : rawMessage
        .replace(/(?:^|\s)(?:precio|costo|valor)\s*:?\s*(?:S\/?\.?\s*)?\{precio\}\s*[.,;:-]?/gim, "")
        .replaceAll("{precio}", "")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
  const message = messageTemplate
    .replaceAll("{producto}", product.name)
    .replaceAll("{talla}", selectedSize)
    .replaceAll("{precio}", String(product.price))
    .replaceAll("{opciones}", details)
    .replaceAll("{catalogo}", catalogUrl);
  return (
    <div className="order-modal-bg" role="dialog" aria-modal="true">
      <div className="order-backdrop" onClick={close} aria-hidden="true" />
      <article className="order-modal">
        <button className="order-close" onClick={close}>
          ×
        </button>
        <div
          className={`order-image${template === "ropa" ? " dual-product-gallery" : ""}`}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("button") || isVideoMedia(displayImage)) return;
            setImageFullscreen(true);
          }}
          onTouchStart={(event) => { swipeStartX.current = event.touches[0]?.clientX ?? null; }}
          onTouchEnd={(event) => {
            if (swipeStartX.current === null) return;
            const distance = (event.changedTouches[0]?.clientX ?? swipeStartX.current) - swipeStartX.current;
            swipeStartX.current = null;
            if (Math.abs(distance) > 45) rotateGallery(distance < 0 ? 1 : -1);
          }}
        >
          {!isVideoMedia(displayImage) && <span className="product-photo-blur" aria-hidden="true" style={{ backgroundImage: `url(${optimizedCatalogImage(displayImage)})` }} />}
          <ProductMedia
            className={`catalog-gallery-media order-gallery-media${galleryFading ? " gallery-fading" : ""}`}
            src={displayImage}
            alt={product.name}
            controls
            autoPlay={showColorVideo}
            decoding="async"
          />
          {selectedColorVideo && <button type="button" className="gallery-video-toggle" onClick={() => setShowColorVideo((current) => !current)}>{showColorVideo ? "Ver foto" : "Ver video"}</button>}
          {food && <span>ARMA TU PEDIDO</span>}
          {template === "ropa" && selectedColorGallery.length > 1 && (
            <div className="order-gallery-arrows">
              <button type="button" aria-label="Foto anterior" onClick={() => rotateGallery(-1)}>‹</button>
              <button type="button" aria-label="Foto siguiente" onClick={() => rotateGallery(1)}>›</button>
            </div>
          )}
          {template === "ropa" && selectedColorGallery.length > 1 && (
            <div className="order-angle-thumbs" aria-label={`Ángulos de ${selectedColorLabel}`}>
              {selectedColorGallery.map((item, index) => (
                <button
                  type="button"
                  className={displayImage === item.image ? "active" : ""}
                  key={`angle-${item.image}-${index}`}
                  onClick={() => { transitionPreview(item.image); setShowColorVideo(false); }}
                  title={`Ángulo ${index + 1}`}
                >
                  <ProductMedia src={item.image} alt={`Ángulo ${index + 1} de ${product.name}`} />
                </button>
              ))}
            </div>
          )}
          {visibleGallery.length > 1 && (
            <div className="order-photo-thumbs">
              {visibleGallery.map((item, index) => (
                <button
                  type="button"
                  className={template === "ropa" ? selectedColorLabel === item.label ? "active" : "" : displayImage === item.image ? "active" : ""}
                  key={`${item.image}-${index}`}
                  onClick={() => {
                    if (template === "ropa" && colorGroup) {
                      setChoices((current) => ({ ...current, [colorGroup.name]: item.value }));
                      transitionPreview(item.image);
                      setShowColorVideo(false);
                    } else if ("value" in item && colorGroup)
                      setChoices((current) => ({
                        ...current,
                        [colorGroup.name]: item.value,
                      }));
                  }}
                  title={`Foto ${index + 1}`}
                >
                  <ProductMedia
                    src={item.image}
                    alt={`Vista ${index + 1} de ${product.name}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="order-content">
          <small>{product.category}</small>
          <h2>{product.name}</h2>
          {!!product.description?.trim() && <p>{product.description}</p>}
          {visibleGroups.filter((group) => template !== "ropa" || !group.name.toLowerCase().includes("color")).map((group) => (
            <OptionGroup
              key={group.name}
              title={group.name}
              values={group.values}
              selected={choices[group.name]}
              choose={(value) => {
                setChoices((current) => ({ ...current, [group.name]: value }));
                if (group.name.toLowerCase().includes("color")) {
                  const firstPhoto = colorGroup?.values.find(
                    (photo) => optionLabel(photo) === optionLabel(value) && parseOptionValue(photo).image,
                  );
                  transitionPreview(parseOptionValue(firstPhoto || "").image || product.image);
                }
              }}
            />
          ))}
          {product.price > 0 && <div className="order-total">
            <span>Precio</span>
            <strong>S/ {product.price}</strong>
          </div>}
          <a
            className="whatsapp-glow"
            href={whatsappOrderUrl(store.whatsapp, message)}
            target="_blank"
          >
            <img src={template === "ropa" ? "/whatsapp-revolt.svg" : "/whatsapp.png"} alt="" />
            <span>ENVIAR PEDIDO POR WHATSAPP</span>
          </a>
          {store.slug === "imeram" && <a style={{display:"block",padding:14,textAlign:"center",background:"#095aca",color:"white",borderRadius:10}} target="_blank" rel="noreferrer" href={whatsappOrderUrl(store.whatsapp, "Hola, solicito una cotización de " + product.name + "\n" + details)}>Solicitar cotización</a>}
        </div>
      </article>
      {imageFullscreen && !isVideoMedia(displayImage) && (
        <div className="product-image-lightbox" role="dialog" aria-modal="true" aria-label={`Imagen ampliada de ${product.name}`} onClick={() => setImageFullscreen(false)}>
          <button type="button" aria-label="Cerrar imagen" onClick={() => setImageFullscreen(false)}>×</button>
          <img src={optimizedCatalogImage(displayImage)} alt={product.name} onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
function OptionGroup({
  title,
  values,
  selected,
  choose,
}: {
  title: string;
  values: string[];
  selected: string;
  choose: (v: string) => void;
}) {
  const color = title.toLowerCase().includes("color");
  return (
    <section className={`option-group${color ? " color-options" : ""}`}>
      <b>{title}</b>
      <div>
        {values.map((v) => (
          <button
            key={v}
            className={selected === v ? "active" : ""}
            onClick={() => choose(v)}
          >
            {selected === v ? "✓ " : ""}
            {optionLabel(v)}
          </button>
        ))}
      </div>
    </section>
  );
}

function productColorNames(product: Product, template: TemplateKey) {
  const group = product.options?.find((g) =>
    g.name.toLowerCase().includes("color"),
  );
  return group?.values.length
    ? group.values
    : template === "accesorios"
      ? ["Rosa", "Dorado", "Negro"]
      : ["Negro", "Beige", "Rosa"];
}
function clothingCategoryLabel(category: string) {
  return (
    (
      {
        TODOS: "Todo",
        NUEVO: "Novedades",
        DENIM: "Denim",
        SETS: "Conjuntos",
        CASACAS: "Chaquetas",
        POLOS: "Polos",
        PANTALONES: "Pantalones",
        POLERAS: "Poleras",
        TACONES: "Tacones",
        SANDALIAS: "Sandalias",
        ZAPATILLAS: "Zapatillas",
        BOTINES: "Botines",
        MULES: "Mules",
      } as Record<string, string>
    )[category] || category.charAt(0) + category.slice(1).toLowerCase()
  );
}
function parseOptionValue(value: string) {
  const match = value.match(/^(.*?)::(#[0-9a-f]{6})(?:::(.*))?$/i);
  const media = match?.[3] ? String(match[3]).split("::") : [];
  return {
    label: (match?.[1] || value).trim(),
    color: match?.[2] || "",
    image: media[0] || "",
    video: media[1] || "",
  };
}
function optionLabel(value: string) {
  return parseOptionValue(value).label;
}
function colorValue(label: string, color: string, image = "", video = "") {
  return `${label.trim()}::${color}${image || video ? `::${image}::${video}` : ""}`;
}
function colorSwatch(name: string) {
  const parsed = parseOptionValue(name);
  if (parsed.color) return parsed.color;
  const key = parsed.label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const colors: Record<string, string> = {
    negro: "#202126",
    beige: "#d8c4a5",
    rosa: "#ef83ad",
    rosado: "#ef83ad",
    dorado: "#d6a94e",
    plateado: "#bdc5cd",
    blanco: "#f3f3f3",
    azul: "#4b74c9",
    rojo: "#d64b58",
    verde: "#4f8a68",
    marron: "#76523c",
    cafe: "#76523c",
    gris: "#8b9198",
    amarillo: "#edc949",
    morado: "#7654a8",
    naranja: "#e9823d",
  };
  const found = Object.keys(colors).find((color) => key.includes(color));
  return found ? colors[found] : "#8d96a5";
}
function productGallery(product: Product) {
  const variants = productColorNames(product, "ropa")
    .map((value) => {
      const parsed = parseOptionValue(value);
      return { label: parsed.label, image: parsed.image };
    })
    .filter((item) => item.image);
  const items = [
    { label: "Foto principal", image: product.image },
    ...variants,
  ];
  return items.filter(
    (item, index) =>
      item.image &&
      items.findIndex((candidate) => candidate.image === item.image) === index,
  );
}

function Admin({
  template,
  products,
  store,
  setStore,
  section,
  setSection,
  editing,
  setEditing,
  saveProduct,
  removeProduct,
  reorderProducts,
  saveSettings,
  close,
  notice,
  adminKey,
}: {
  template: TemplateKey;
  products: Product[];
  store: Store;
  setStore: (s: Store) => void;
  section: AdminSection;
  setSection: (s: AdminSection) => void;
  editing: Product | null;
  setEditing: (p: Product | null) => void;
  saveProduct: (p: Product) => void;
  removeProduct: (p: Product) => void;
  reorderProducts: (products: Product[]) => void;
  saveSettings: (e: FormEvent) => void;
  close: () => void;
  notice: string;
  adminKey: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [draggedProductId, setDraggedProductId] = useState<number | null>(null);
  const update = (k: keyof Store, v: string | number) =>
    setStore({ ...store, [k]: v });
  const collectionVideo = isVideoMedia(store.collectionBackgroundImage);
  const backgroundPresets =
    template === "mujer" || template === "accesorios"
      ? ["#25131c", "#3a1827", "#5a243c", "#f6e8ef", "#fff7fa"]
      : template === "restaurantes"
        ? ["#101814", "#17261f", "#302318", "#f2eadf", "#0b1210"]
        : template === "comida-rapida"
          ? ["#180807", "#35100c", "#4a1c08", "#241400", "#fff2d0"]
          : ["#08090d", "#111a29", "#17243b", "#f1f3f7", "#242129"];
  const themes = [
    {
      name: "Editorial rosa",
      backgroundColor: "#25131c",
      surfaceColor: "#351826",
      accent: "#ff9abd",
      secondaryColor: "#ff5f9c",
      buttonColor: "#25d366",
      textColor: "#fff7fb",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      overlayStrength: 0.38,
    },
    {
      name: "Neón premium",
      backgroundColor: "#050714",
      surfaceColor: "#0d1428",
      accent: "#66e3ff",
      secondaryColor: "#725cff",
      buttonColor: "#20cf6a",
      textColor: "#f5f8ff",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-space)",
      overlayStrength: 0.52,
    },
    {
      name: "Gourmet",
      backgroundColor: "#121914",
      surfaceColor: "#19251e",
      accent: "#e3b96f",
      secondaryColor: "#e3b96f",
      buttonColor: "#25c86b",
      textColor: "#fff9ed",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-cormorant)",
      overlayStrength: 0.45,
    },
    {
      name: "Minimal crema",
      backgroundColor: "#eee8df",
      surfaceColor: "#fffaf4",
      accent: "#a64c69",
      secondaryColor: "#27242a",
      buttonColor: "#18b965",
      textColor: "#211d20",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      overlayStrength: 0.08,
    },
  ];
  const applyTheme = (theme: (typeof themes)[number]) =>
    setStore({ ...store, ...theme });
  async function uploadStoreImage(
    field:
      | "logoUrl"
      | "heroImage"
      | "collectionBackgroundImage"
      | "surfaceBackgroundImage",
    file?: File,
  ) {
    if (!file) return;
    if (field === "heroImage" && !(await isHorizontalHeroFile(file))) {
      alert(horizontalHeroMessage);
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await optimizeImageBeforeUpload(file));
      const r = await fetch("/api/upload?template=" + encodeURIComponent(new URLSearchParams(location.search).get("catalogo") || "ropa"), { method: "POST", body: form });
      if (!r.ok) {
        alert(
          field === "collectionBackgroundImage"
            ? "No se pudo subir. Usa un MP4 de hasta 50 MB o una imagen compatible."
            : "No se pudo subir el archivo.",
        );
        return;
      }
      const d = await r.json();
      if (field === "surfaceBackgroundImage")
        setStore({
          ...store,
          surfaceBackgroundImage: d.url,
          surfaceStyle: "media",
        });
      else update(field, d.url);
    } finally {
      setUploading(false);
    }
  }
  async function uploadHeroMedia(files:FileList|null){
    if(!files?.length)return;
    const selected=Array.from(files);
    const horizontal=await horizontalHeroFiles(selected);
    if(horizontal.length!==selected.length)alert(horizontalHeroMessage);
    if(!horizontal.length)return;
    setUploading(true);
    try{const urls:string[]=[];for(const file of horizontal){const form=new FormData();form.append("file",await optimizeImageBeforeUpload(file));const response=await fetch("/api/upload?template=" + encodeURIComponent(new URLSearchParams(location.search).get("catalogo") || "ropa"),{method:"POST",body:form});if(response.ok){const result=await response.json();urls.push(String(result.url))}}if(urls.length)setStore({...store,heroImage:urls.join("|||")});else alert("No se pudo subir la portada.")}
    finally{setUploading(false)}
  }
  const typeItems = catalogTypes(
    products,
    store,
    store.heroImage || products[0]?.image || "",
  );
  const categoryBackgroundImage = categoryBackground(store.categorySettings);
  const categoryBackgroundColorValue = categoryBackgroundColor(store.categorySettings);
  const homeLayout = homeLayoutSettings(store.categorySettings);
  const heroColors = heroColorSettings(store.categorySettings, store);
  const updateHomeLayout = (patch: Partial<HomeLayoutSettings>) =>
    update(
      "categorySettings",
      setHomeLayoutSettings(store.categorySettings, { ...homeLayout, ...patch }),
    );
  const homeSectionOptions = [
    ["header", "Encabezado"],
    ["hero", "Portada"],
    ["promo", "Barra de anuncio"],
    ["categories", "Categorías"],
    ["products", "Productos"],
    ["footer", "Pie de página"],
  ] as const;
  const applyVisualEffectsPreview = (settings: VisualEffectsSettings) => {
    requestAnimationFrame(() => {
      const main = catalogPreviewRef.current?.contentDocument?.querySelector(
        "main.storefront",
      );
      if (!main) return;
      main.classList.toggle("catalog-3d", settings.card3d);
      main.classList.toggle("sparkle-products", settings.productSparkles);
      main.classList.toggle("dia-hero", settings.heroReveal);
    });
  };
  const updateVisualEffects = (patch: Partial<VisualEffectsSettings>) => {
    const next = { ...visualEffects, ...patch };
    update(
      "categorySettings",
      setVisualEffectsSettings(store.categorySettings, next),
    );
    applyVisualEffectsPreview(next);
  };
  const saveTypeItems = (items: CatalogType[]) =>
    setStore({
      ...store,
      categorySettings: stringifyCategorySettings(
        items,
        categoryBackgroundImage,
        categoryBackgroundColorValue,
        store.categorySettings,
      ),
    });
  const updateType = (index: number, patch: Partial<CatalogType>) =>
    saveTypeItems(
      typeItems.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  async function uploadTypeImage(index: number, file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await optimizeImageBeforeUpload(file));
      const r = await fetch("/api/upload", { method: "POST", body: form });
      if (!r.ok) return alert("No se pudo subir la foto del tipo.");
      const d = await r.json();
      updateType(index, { image: String(d.url) });
    } finally {
      setUploading(false);
    }
  }
  async function uploadCategoryBackground(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await optimizeImageBeforeUpload(file));
      const response = await fetch("/api/upload?template=" + encodeURIComponent(new URLSearchParams(location.search).get("catalogo") || "ropa"), { method: "POST", body: form });
      if (!response.ok) return alert("No se pudo subir el fondo de categorías.");
      const result = await response.json() as { url?: string };
      if (!result.url) return;
      setStore({
        ...store,
        categorySettings: stringifyCategorySettings(typeItems, String(result.url), "", store.categorySettings),
      });
    } finally {
      setUploading(false);
    }
  }
  function clearCategoryBackground() {
    setStore({
      ...store,
      categorySettings: stringifyCategorySettings(typeItems, "", "", store.categorySettings),
    });
  }
  const addType = () =>
    saveTypeItems([
      ...typeItems,
      { key: `NUEVO-${typeItems.length}`, label: "Nuevo tipo", image: "" },
    ]);
  const removeType = (index: number) =>
    saveTypeItems(typeItems.filter((_, i) => i !== index));
  const moveType = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= typeItems.length) return;
    const next = [...typeItems];
    [next[index], next[target]] = [next[target], next[index]];
    saveTypeItems(next);
  };
  return (
    <main className="admin-shell">
      {notice && <div className="toast">{notice}</div>}
      <aside className="admin-sidebar">
        <div className="admin-mark">
          {store.logoUrl ? (
            <img className="admin-brand-logo" {...imeramLogoProps(store)} src={store.logoUrl} alt={store.name} />
          ) : (
            <><i></i><b>{store.name}</b></>
          )}
          <small>PANEL ADMIN</small>
        </div>
        <label className="catalog-switcher">
          CATÁLOGO A EDITAR
          <select
            value={template}
            onChange={(e) =>
              (location.href = `/admin?catalogo=${e.target.value}`)
            }
          >
            {catalogMenuItems.map((item) => (
              <option value={item.key} key={item.key}>{item.label}</option>
            ))}
          </select>
        </label>
        <nav>
          <button
            className={section === "products" ? "active" : ""}
            onClick={() => setSection("products")}
          >
            ▦ Productos y diseño
          </button>
          <button
            className={section === "cover" ? "active" : ""}
            onClick={() => setSection("cover")}
          >
            <span className="admin-nav-icon nav-home" aria-hidden="true"></span>
            <span>Portada</span>
          </button>
          <button
            className={section === "flyers" ? "active" : ""}
            onClick={() => setSection("flyers")}
          >
            ✦ Crear flyers
          </button>
          <button
            className={section === "business" ? "active" : ""}
            onClick={() => setSection("business")}
          >
            ◎ Mi negocio
          </button>
        </nav>
        <button className="view-store" onClick={close}>
          ← Ver catálogo
        </button>
        <small className="account">
          Acceso directo · Sin cuenta
          <br />
          Ábrelo desde cualquier cuenta
        </small>
      </aside>
      <section className="admin-content">
        <header>
          <div>
            <small>
              ADMINISTRACIÓN · {store.slug === "imeram" ? "FERRETERÍA" : templates[template].label.toUpperCase()}
            </small>
            <h1>
              {section === "products"
                ? "Productos y diseño"
                : section === "cover"
                  ? "Portada del catálogo"
                  : section === "flyers"
                    ? "Estudio de flyers"
                    : "Mi negocio"}
            </h1>
          </div>
          {section === "products" && (
            <button
              className="admin-primary"
              onClick={() =>
                setEditing({
                  id: 0,
                  name: "",
                  category: "NUEVO",
                  description:
                    template === "restaurantes" || template === "comida-rapida"
                      ? "Descripción del plato"
                      : "Tallas por consultar",
                  price: 0,
                  oldPrice: 0,
                  image: "",
                  options: [],
                  whatsappMessage:
                    "Hola, quiero pedir {producto}.\n{opciones}\nPrecio: S/ {precio}",
                  active: true,
                })
              }
            >
              + Nuevo producto
            </button>
          )}
        </header>
        {section === "products" && (
          <>
            <form
              className="admin-card collection-designer"
              onSubmit={saveSettings}
            >
              <div className="collection-designer-head">
                <div>
                  <small>FONDO Y VENTANAS DE PRODUCTOS</small>
                  <h2>Diseña el escenario de tus modelos</h2>
                  <p>
                    Cambia el fondo, el color de cada ventana y agrega
                    movimiento. Puedes subir imágenes, animaciones o un video
                    MP4 nítido.
                  </p>
                </div>
                <button className="admin-primary" disabled={uploading}>
                  Guardar diseño
                </button>
              </div>
              <div className="collection-designer-grid">
                <section
                  className={`collection-admin-preview collection-motion-${store.collectionMotion}`}
                  style={
                    {
                      "--collection-bg": store.collectionBackgroundColor,
                      "--collection-image":
                        store.collectionBackgroundImage && !collectionVideo
                          ? `url(${store.collectionBackgroundImage})`
                          : "none",
                      "--collection-overlay": store.collectionBackgroundImage
                        ? store.collectionOverlayStrength
                        : 0,
                      "--surface": store.surfaceColor,
                      "--accent": store.accent,
                    } as React.CSSProperties
                  }
                >
                  {collectionVideo && (
                    <>
                      <video
                        className="collection-background-video"
                        src={store.collectionBackgroundImage}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        aria-hidden="true"
                      />
                      <span
                        className="collection-video-overlay"
                        aria-hidden="true"
                      ></span>
                    </>
                  )}
                  <i className="collection-light light-one"></i>
                  <i className="collection-light light-two"></i>
                  <div
                    className={`collection-preview-card surface-preview-${store.surfaceStyle}`}
                    style={
                      {
                        "--surface-image": store.surfaceBackgroundImage
                          ? `url(${store.surfaceBackgroundImage})`
                          : "none",
                      } as React.CSSProperties
                    }
                  >
                    <span></span>
                    <b>Vista del modelo</b>
                    <small>S/ 69</small>
                  </div>
                </section>
                <div className="collection-designer-fields">
                  <div className="collection-color-pair">
                    <ColorField
                      label="Color del fondo de productos"
                      value={store.collectionBackgroundColor}
                      change={(v) => update("collectionBackgroundColor", v)}
                    />
                    <ColorField
                      label="Color de la ventana del modelo"
                      value={store.surfaceColor}
                      change={(v) => update("surfaceColor", v)}
                    />
                  </div>
                  <label>
                    Animación del fondo
                    <select
                      value={store.collectionMotion}
                      onChange={(e) =>
                        update("collectionMotion", e.target.value)
                      }
                    >
                      <option value="none">Sin movimiento</option>
                      <option value="gradient">Luces en movimiento</option>
                      <option value="float">Burbujas flotantes</option>
                      <option value="zoom">Imagen con zoom suave</option>
                      <option value="aurora">Aurora de colores</option>
                      <option value="waves">Ondas luminosas</option>
                      <option value="grid">Cuadrícula futurista</option>
                      <option value="blinking-squares">
                        Cuadros parpadeantes ReactBits
                      </option>
                      <option value="pulse">Pulso de color</option>
                      <option value="drift">Imagen flotante</option>
                    </select>
                  </label>
                  <div className="mobile-promo-controls">
                    <label>
                      Productos por fila en celular
                      <select
                        value={store.mobileColumns}
                        onChange={(e) =>
                          update("mobileColumns", Number(e.target.value))
                        }
                      >
                        <option value={1}>1 producto grande</option>
                        <option value={2}>2 productos compactos</option>
                      </select>
                    </label>
                    <label>
                      Texto del anuncio en movimiento
                      <input
                        value={store.promoText}
                        maxLength={180}
                        onChange={(e) => update("promoText", e.target.value)}
                        placeholder="Ejemplo: 20% de descuento solo por hoy"
                      />
                    </label>
                  </div>
                  <section className="catalog-type-editor">
                    <div className="catalog-type-head">
                      <div>
                        <b>Tipos que salen al entrar</b>
                        <span>
                          Edita los círculos grandes: texto, foto y cantidad de
                          tipos.
                        </span>
                      </div>
                      <button type="button" onClick={addType}>
                        + Agregar tipo
                      </button>
                    </div>
                    <div className="catalog-type-grid">
                      {typeItems.map((item, index) => (
                        <article key={`${item.key}-${index}`}>
                          <div>
                            {item.image ? (
                              <img src={item.image} alt={item.label} />
                            ) : (
                              <span>Foto</span>
                            )}
                          </div>
                          <label>
                            Texto visible
                            <input
                              value={item.label}
                              onChange={(e) =>
                                updateType(index, { label: e.target.value })
                              }
                            />
                          </label>
                          <label>
                            Categoría que filtra
                            <input
                              value={item.key}
                              onChange={(e) =>
                                updateType(index, {
                                  key: e.target.value.toUpperCase(),
                                })
                              }
                            />
                            <small>
                              Ejemplo: TODOS, POLOS, PANTALONES, POLERAS.
                            </small>
                          </label>
                          <label className="type-photo-upload">
                            Elegir foto
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={(e) =>
                                uploadTypeImage(index, e.target.files?.[0])
                              }
                            />
                          </label>
                          {item.key !== "TODOS" && (
                            <button
                              type="button"
                              className="remove-type"
                              onClick={() => removeType(index)}
                            >
                              Quitar tipo
                            </button>
                          )}
                        </article>
                      ))}
                    </div>
                  </section>
                  <section className="window-background-controls">
                    <label>
                      Tipo de fondo de las ventanas
                      <select
                        value={store.surfaceStyle}
                        onChange={(e) => update("surfaceStyle", e.target.value)}
                      >
                        <option value="solid">Color sólido</option>
                        <option value="gradient">Degradado moderno</option>
                        <option value="glass">Vidrio translúcido</option>
                        <option value="media">Imagen o animación subida</option>
                      </select>
                    </label>
                    <div className="window-media-upload">
                      <div>
                        {store.surfaceBackgroundImage ? (
                          <img
                            src={store.surfaceBackgroundImage}
                            alt="Fondo de las ventanas"
                          />
                        ) : (
                          <span>Sin archivo</span>
                        )}
                      </div>
                      <label>
                        Subir fondo para las ventanas
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(e) =>
                            uploadStoreImage(
                              "surfaceBackgroundImage",
                              e.target.files?.[0],
                            )
                          }
                        />
                        <small>
                          {uploading
                            ? "Subiendo…"
                            : "JPG, PNG, GIF o WebP · máximo 12 MB"}
                        </small>
                      </label>
                    </div>
                    <label>
                      O pegar URL del fondo
                      <input
                        value={store.surfaceBackgroundImage}
                        onChange={(e) =>
                          update("surfaceBackgroundImage", e.target.value)
                        }
                        placeholder="https://..."
                      />
                    </label>
                    {store.surfaceBackgroundImage && (
                      <button
                        type="button"
                        className="clear-collection-image"
                        onClick={() => update("surfaceBackgroundImage", "")}
                      >
                        Quitar fondo de las ventanas
                      </button>
                    )}
                  </section>
                  <section className="collection-image-upload">
                    <div>
                      {store.collectionBackgroundImage ? (
                        collectionVideo ? (
                          <video
                            src={store.collectionBackgroundImage}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="auto"
                          />
                        ) : (
                          <img
                            src={store.collectionBackgroundImage}
                            alt="Fondo de productos"
                          />
                        )
                      ) : (
                        <span>Sin fondo</span>
                      )}
                    </div>
                    <label>
                      Subir imagen o video MP4
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4"
                        onChange={(e) =>
                          uploadStoreImage(
                            "collectionBackgroundImage",
                            e.target.files?.[0],
                          )
                        }
                      />
                      <small>
                        {uploading
                          ? "Subiendo archivo…"
                          : "MP4 nítido hasta 50 MB · imágenes hasta 12 MB"}
                      </small>
                    </label>
                  </section>
                  <label>
                    O pegar URL de imagen, GIF o MP4
                    <input
                      value={store.collectionBackgroundImage}
                      onChange={(e) =>
                        update("collectionBackgroundImage", e.target.value)
                      }
                      placeholder="https://.../fondo.mp4"
                    />
                  </label>
                  {store.collectionBackgroundImage && (
                    <button
                      type="button"
                      className="clear-collection-image"
                      onClick={() => update("collectionBackgroundImage", "")}
                    >
                      Quitar archivo y usar solo color
                    </button>
                  )}
                  <label>
                    Oscurecer fondo{" "}
                    <output>
                      {Math.round(store.collectionOverlayStrength * 100)}%
                    </output>
                    <input
                      className="range-control"
                      type="range"
                      min="0"
                      max="0.85"
                      step="0.05"
                      value={store.collectionOverlayStrength}
                      onChange={(e) =>
                        update(
                          "collectionOverlayStrength",
                          Number(e.target.value),
                        )
                      }
                    />
                  </label>
                </div>
              </div>
              <div className="cross-account-edit">
                <div>
                  <b>¿Se acabaron los créditos de esta cuenta?</b>
                  <span>
                    Abre el mismo administrador desde otra cuenta o navegador.
                    No necesita iniciar sesión y encontrará todos los cambios
                    guardados.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard.writeText(
                      `${readableCatalogOrigin(location.origin)}/admin?catalogo=${template}`,
                    )
                  }
                >
                  Copiar enlace para editar
                </button>
              </div>
            </form>
            <div className="admin-card">
              <div className="admin-card-title">
                <b>{products.length} productos</b>
                <span>
                  Edita la información y prueba sus colores con el carrusel.
                </span>
              </div>
              <div className="product-list">
                {products.map((p) => {
                  const gallery = productGallery(p);
                  return (
                    <article key={p.id}>
                      <AdminProductGallery product={p} />
                      <div>
                        <b>{p.name}</b>
                        <span>
                          {p.category} {p.price > 0 ? `· S/ ${p.price} ` : "· "}{gallery.length}{" "}
                          {gallery.length === 1 ? "foto" : "colores"} ·{" "}
                          {p.active ? "Visible" : "Oculto"}
                        </span>
                      </div>
                      <button onClick={() => setEditing(p)}>Editar</button>
                      <button
                        className="danger"
                        onClick={() => removeProduct(p)}
                      >
                        Eliminar
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </>
        )}
        {section === "cover" && (
          <form className="cover-studio" onSubmit={saveSettings}>
            <div className="admin-card cover-preview-card">
              <div className="admin-card-title">
                <div>
                  <b>Vista previa de portada</b>
                  <span>Lo que ves aquí se replica en el catálogo real.</span>
                </div>
              </div>
              <section
                className="admin-cover-preview"
                style={{
                  backgroundImage: isVideoMedia(coverPreviewMedia)?undefined:`linear-gradient(90deg,rgba(4,7,12,.88),rgba(4,7,12,.2)),url(${coverPreviewMedia})`,
                }}
              >
                {isVideoMedia(coverPreviewMedia)&&<video className="admin-hero-video" src={coverPreviewMedia} autoPlay muted loop playsInline/>}
                {store.logoUrl ? (
                  <img {...imeramLogoProps(store)} src={store.logoUrl} alt="Logo" />
                ) : (
                  <b
                    className="cover-logo-fallback"
                    style={{ fontFamily: store.storeNameFont }}
                  >
                    {store.name}
                  </b>
                )}
                {store.heroEyebrow && <small style={{ fontFamily: store.heroEyebrowFont, color: heroColors.eyebrow }}>{store.heroEyebrow}</small>}
                {store.catalogTitle && <h2 style={{ fontFamily: store.heroFont, color: heroColors.title }}>{store.catalogTitle}</h2>}
                {store.heroHighlight && <em style={{ fontFamily: store.heroHighlightFont, color: heroColors.highlight }}>{store.heroHighlight}</em>}
                {store.heroDescription && <p style={{ fontFamily: store.heroDescriptionFont, color: heroColors.description }}>{store.heroDescription}</p>}
                {store.heroCtaLabel && <span
                  style={{
                    background: store.heroButtonColor,
                    color: contrastText(store.heroButtonColor),
                    fontFamily: store.heroCtaFont,
                  }}
                >
                  {store.heroCtaLabel} →
                </span>}
              </section>
            </div>
            <div className="admin-card cover-fields">
              <div>
                <small>CONTENIDO PRINCIPAL</small>
                <h2>Edita todo lo que aparece al entrar</h2>
                <p>Cada texto puede tener su propia tipografía.</p>
              </div>
              <section className="cover-logo-editor featured-logo">
                <div>
                  {store.logoUrl ? (
                    <img {...imeramLogoProps(store)} src={store.logoUrl} alt="Vista previa del logo" />
                  ) : (
                    <span>Tu logo</span>
                  )}
                </div>
                <label>
                  1. Carga el logo de tu marca
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      uploadStoreImage("logoUrl", e.target.files?.[0])
                    }
                  />
                  <small>
                    {uploading
                      ? "Subiendo..."
                      : "PNG transparente recomendado · máximo 5 MB"}
                  </small>
                </label>
              </section>
              <label>
                O pegar URL del logo
                <input
                  value={store.logoUrl}
                  onChange={(e) => update("logoUrl", e.target.value)}
                  placeholder="https://..."
                />
              </label>
              <section className="cover-image-uploader">
                <div>
                  {store.heroImage ? (
                    <img
                      src={store.heroImage}
                      alt="Vista previa de la portada"
                    />
                  ) : (
                    <span>Sin portada</span>
                  )}
                </div>
                <label>
                  2. Foto de portada desde tu computadora
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      uploadStoreImage("heroImage", e.target.files?.[0])
                    }
                  />
                  <small>
                    {uploading
                      ? "Subiendo imagen..."
                      : "Recomendado: horizontal · JPG, PNG o WebP"}
                  </small>
                </label>
              </section>
              <label>
                O pegar URL de la foto
                <input
                  value={store.heroImage}
                  onChange={(e) => update("heroImage", e.target.value)}
                  placeholder="https://..."
                />
              </label>
              <CoverTextBackdropToggle
                checked={heroColors.textBackdrop}
                change={(textBackdrop) => update("categorySettings", setHeroColorSettings(store.categorySettings, { ...heroColors, textBackdrop }))}
              />
              <div className="cover-text-control">
                <label>
                  Texto pequeño superior
                  <input
                    value={store.heroEyebrow}
                    onChange={(e) => update("heroEyebrow", e.target.value)}
                    placeholder="NUEVA TEMPORADA"
                  />
                </label>
                <FontSelect
                  label="Tipografía del texto superior"
                  value={store.heroEyebrowFont}
                  change={(v) => update("heroEyebrowFont", v)}
                />
              </div>
              <div className="cover-text-control">
                <label>
                  Título principal
                  <input
                    value={store.catalogTitle}
                    onChange={(e) => update("catalogTitle", e.target.value)}
                    placeholder="NUEVA COLECCIÓN"
                  />
                </label>
                <FontSelect
                  label="Tipografía del título"
                  value={store.heroFont}
                  change={(v) => update("heroFont", v)}
                />
              </div>
              <div className="cover-text-control">
                <label>
                  Texto destacado o año
                  <input
                    value={store.heroHighlight}
                    onChange={(e) => update("heroHighlight", e.target.value)}
                    placeholder="2026"
                  />
                </label>
                <FontSelect
                  label="Tipografía del destacado"
                  value={store.heroHighlightFont}
                  change={(v) => update("heroHighlightFont", v)}
                />
              </div>
              <div className="cover-text-control">
                <label>
                  Descripción
                  <textarea
                    rows={3}
                    value={store.heroDescription}
                    onChange={(e) => update("heroDescription", e.target.value)}
                    placeholder="Escribe una frase que invite a comprar."
                  />
                </label>
                <FontSelect
                  label="Tipografía de la descripción"
                  value={store.heroDescriptionFont}
                  change={(v) => update("heroDescriptionFont", v)}
                />
              </div>
              <div className="cover-text-control">
                <label>
                  Texto del botón
                  <input
                    value={store.heroCtaLabel}
                    onChange={(e) => update("heroCtaLabel", e.target.value)}
                    placeholder="Ver colección"
                  />
                </label>
                <FontSelect
                  label="Tipografía del botón"
                  value={store.heroCtaFont}
                  change={(v) => update("heroCtaFont", v)}
                />
              </div>
              <button className="admin-primary save-cover" disabled={uploading}>
                Guardar portada
              </button>
            </div>
          </form>
        )}
        {section === "products" && (
          <form
            className="visual-studio merged-appearance"
            onSubmit={saveSettings}
          >
            <div className="admin-card preview-card">
              <div className="preview-title">
                <b>Vista previa en vivo</b>
                <span>Fondo y ventana del producto</span>
              </div>
              <div
                className="theme-preview advanced"
                style={{
                  backgroundColor: store.backgroundColor,
                  backgroundImage: `linear-gradient(rgba(4,7,12,${store.overlayStrength}),rgba(4,7,12,${Math.min(0.95, store.overlayStrength + 0.08)})),${store.backgroundImage ? `url(${store.backgroundImage})` : "none"}`,
                  fontFamily: store.fontFamily,
                  color: store.textColor,
                }}
              >
                <span style={{ color: store.accent }}>NUEVA EXPERIENCIA</span>
                <strong style={{ fontFamily: store.heroFont }}>
                  {store.catalogTitle}
                </strong>
                <div
                  className="mini-product-window"
                  style={{ background: store.surfaceColor }}
                >
                  <b style={{ fontFamily: store.productFont }}>
                    Nombre del modelo
                  </b>
                  <strong style={{ fontFamily: store.priceFont }}>S/ 69</strong>
                  <button
                    type="button"
                    style={{
                      background: store.buttonColor,
                      color: contrastText(store.buttonColor),
                      fontFamily: store.buttonFont,
                    }}
                  >
                    PEDIR AHORA
                  </button>
                </div>
              </div>
            </div>
            <div className="admin-card design-card">
              <div>
                <small>DISEÑO DE PRODUCTOS</small>
                <h2>Tipografías, botones y ventanas</h2>
              </div>
              <div className="theme-presets">
                {themes.map((theme) => (
                  <button
                    type="button"
                    key={theme.name}
                    onClick={() => applyTheme(theme)}
                  >
                    <i
                      style={{
                        background: `linear-gradient(135deg,${theme.backgroundColor} 50%,${theme.secondaryColor} 50%)`,
                      }}
                    ></i>
                    <span>{theme.name}</span>
                  </button>
                ))}
              </div>
              <div className="design-divider"></div>
              <div className="design-section">
                <b>Tipografía por sector</b>
                <div className="font-sector-grid">
                  <FontSelect
                    label="Texto general"
                    value={store.fontFamily}
                    change={(v) => update("fontFamily", v)}
                  />
                  <FontSelect
                    label="Portada principal"
                    value={store.heroFont}
                    change={(v) => update("heroFont", v)}
                  />
                  <FontSelect
                    label="Nombre del modelo"
                    value={store.productFont}
                    change={(v) => update("productFont", v)}
                  />
                  <FontSelect
                    label="Precios"
                    value={store.priceFont}
                    change={(v) => update("priceFont", v)}
                  />
                  <FontSelect
                    label="Botones"
                    value={store.buttonFont}
                    change={(v) => update("buttonFont", v)}
                  />
                  <FontSelect
                    label="Títulos secundarios"
                    value={store.headingFont}
                    change={(v) => update("headingFont", v)}
                  />
                </div>
              </div>
              <div className="design-section">
                <b>Colores de cada sector</b>
                <div className="custom-color-grid">
                  <ColorField
                    label="Fondo general del catálogo"
                    value={store.backgroundColor}
                    change={(v) => update("backgroundColor", v)}
                  />
                  <ColorField
                    label="Ventanas de cada modelo"
                    value={store.surfaceColor}
                    change={(v) => update("surfaceColor", v)}
                  />
                  <ColorField
                    label="Texto"
                    value={store.textColor}
                    change={(v) => update("textColor", v)}
                  />
                  <ColorField
                    label="Detalles y bordes"
                    value={store.accent}
                    change={(v) => update("accent", v)}
                  />
                  <ColorField
                    label="Botón WhatsApp"
                    value={store.buttonColor}
                    change={(v) => update("buttonColor", v)}
                  />
                  <ColorField
                    label="Botón Ver colores"
                    value={store.secondaryColor}
                    change={(v) => update("secondaryColor", v)}
                  />
                  <ColorField
                    label="Botón Ver catálogo"
                    value={store.heroButtonColor}
                    change={(v) => update("heroButtonColor", v)}
                  />
                </div>
                <span className="background-presets">
                  {backgroundPresets.map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={
                        store.backgroundColor.toLowerCase() === color
                          ? "active"
                          : ""
                      }
                      style={{ background: color }}
                      onClick={() => update("backgroundColor", color)}
                      aria-label={`Usar fondo ${color}`}
                    ></button>
                  ))}
                </span>
              </div>
              <div className="design-section">
                <label>
                  Intensidad de la imagen general{" "}
                  <output>{Math.round(store.overlayStrength * 100)}%</output>
                  <input
                    className="range-control"
                    type="range"
                    min="0"
                    max="0.92"
                    step="0.02"
                    value={store.overlayStrength}
                    onChange={(e) =>
                      update("overlayStrength", Number(e.target.value))
                    }
                  />
                </label>
                <label>
                  Imagen de fondo general (URL)
                  <input
                    value={store.backgroundImage}
                    onChange={(e) => update("backgroundImage", e.target.value)}
                    placeholder="https://..."
                  />
                </label>
              </div>
              <button className="admin-primary save-design">
                Guardar tipografías y colores
              </button>
            </div>
          </form>
        )}
        {section === "flyers" && (
          <FlyerStudio products={products} store={store} />
        )}
        {section === "business" && (
          <form
            className="admin-card form-card business"
            onSubmit={saveSettings}
          >
            <h2>Datos del negocio</h2>
            <label>
              Nombre de la tienda
              <input
                value={store.name}
                onChange={(e) => update("name", e.target.value)}
              />
            </label>
            <label>
              WhatsApp
              <input
                value={store.whatsapp}
                onChange={(e) =>
                  update("whatsapp", e.target.value.replace(/\D/g, ""))
                }
              />
            </label>
            <div className="logo-uploader">
              <div className="logo-preview">
                {store.logoUrl ? (
                  <img {...imeramLogoProps(store)} src={store.logoUrl} alt="Vista previa del logo" />
                ) : (
                  <span>Tu logo</span>
                )}
              </div>
              <label>
                Subir logo desde archivo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) =>
                    uploadStoreImage("logoUrl", e.target.files?.[0])
                  }
                />
                <small>
                  {uploading ? "Subiendo..." : "PNG, JPG o WebP · máximo 5 MB"}
                </small>
              </label>
            </div>
            <label>
              O usar URL del logo
              <input
                value={store.logoUrl}
                onChange={(e) => update("logoUrl", e.target.value)}
                placeholder="https://..."
              />
            </label>
            <div className="share-links">
              <label>
                Link fijo del catálogo
                <input
                  readOnly
                  value={readableCatalogUrl(template)}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard.writeText(
                    readableCatalogUrl(template),
                  )
                }
              >
                Copiar catálogo
              </button>
              <label>
                Link fijo del administrador
                <input
                  readOnly
                  value={`${readableCatalogOrigin(location.origin)}/admin?catalogo=${template}`}
                />
                <small className="field-help">
                  Editar no cambia ninguno de estos enlaces.
                </small>
              </label>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard.writeText(
                    `${readableCatalogOrigin(location.origin)}/admin?catalogo=${template}`,
                  )
                }
              >
                Copiar admin
              </button>
            </div>
            <button className="admin-primary" disabled={uploading}>
              Guardar negocio
            </button>
          </form>
        )}
      </section>
      {editing && (
        <ProductEditor
          p={editing}
          template={template}
          close={() => setEditing(null)}
          save={saveProduct}
        />
      )}
    </main>
  );
}

function AdminV2({
  template,
  products,
  store,
  setStore,
  section,
  setSection,
  editing,
  setEditing,
  saveProduct,
  removeProduct,
  reorderProducts,
  saveSettings,
  close,
  notice,
}: {
  template: TemplateKey;
  products: Product[];
  store: Store;
  setStore: (s: Store) => void;
  section: AdminSection;
  setSection: (s: AdminSection) => void;
  editing: Product | null;
  setEditing: (p: Product | null) => void;
  saveProduct: (p: Product) => void;
  removeProduct: (p: Product) => void;
  reorderProducts: (products: Product[]) => void;
  saveSettings: (e: FormEvent) => void;
  close: () => void;
  notice: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [draggedProductId, setDraggedProductId] = useState<number | null>(null);
  const tenantMode = typeof window !== "undefined" && Boolean(customerSubdomain(location.hostname) || new URLSearchParams(location.search).get("tienda"));
  const [clients, setClients] = useState<Array<{id:number;slug:string;name:string;templateKey:string;adminKey:string}>>([]);
  const [clientDraft, setClientDraft] = useState({ name: "", slug: "", templateKey: "ropa", password: "" });
  const [creatingClient, setCreatingClient] = useState(false);
  const [clientCreateError, setClientCreateError] = useState("");
  useEffect(() => { if (!tenantMode) fetch("/api/tenants").then((r) => r.ok ? r.json() : { clients: [] }).then((data) => setClients(data.clients || [])); }, []);
  async function createClient(event: FormEvent) {
    event.preventDefault();
    setCreatingClient(true);
    setClientCreateError("");
    try {
      const response = await fetch("/api/tenants", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(clientDraft) });
      if (!response.ok) {
      const message = response.status === 503
        ? "No se pudo crear el cliente en este momento. Inténtalo nuevamente."
        : response.status === 401 || response.status === 403
          ? "Inicia sesión con la cuenta autorizada para crear clientes."
          : response.status === 409
            ? "Ese subdominio ya existe. Elige otro nombre."
            : response.status === 400
              ? "El subdominio no es válido. Usa al menos 3 letras, números o guiones."
              : "No se pudo crear el cliente. Inténtalo más tarde.";
        setClientCreateError(message);
        return;
      }
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        setClientCreateError("La creación no terminó correctamente. Inténtalo nuevamente.");
        return;
      }
      const data = await response.json().catch(() => null);
      if (!data?.client) {
        setClientCreateError("La creación no terminó correctamente. Inténtalo nuevamente.");
        return;
      }
      setClients((current) => [data.client, ...current]);
      setClientDraft({ name: "", slug: "", templateKey: "ropa", password: "" });
    } catch {
      setClientCreateError("No se pudo conectar con el creador. Inténtalo nuevamente.");
    } finally {
      setCreatingClient(false);
    }
  }
  async function removeClient(client: {id:number;slug:string;name:string}) {
    if (!confirm(`¿Eliminar definitivamente ${client.name}?\n\nSe borrarán su subdominio, acceso y productos. Esta acción no se puede deshacer.`)) return;
    const response = await fetch("/api/tenants", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: client.id, slug: client.slug }) });
    if (!response.ok) return alert("No se pudo eliminar el cliente. Recarga la página e inténtalo nuevamente.");
    setClients((current) => current.filter((item) => item.id !== client.id));
    alert(`${client.name} y su subdominio fueron eliminados.`);
  }
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">(
    "mobile",
  );
  const catalogPreviewRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = catalogPreviewRef.current;
    if (!frame) return;
    const sendPreview = () => frame.contentWindow?.postMessage(
      { type: "catalog-preview-update", store, products },
      location.origin,
    );
    const receiveReady = (event: MessageEvent) => {
      if (event.origin === location.origin && event.source === frame.contentWindow && event.data?.type === "catalog-preview-ready") sendPreview();
    };
    frame.addEventListener("load", sendPreview);
    window.addEventListener("message", receiveReady);
    sendPreview();
    return () => {
      frame.removeEventListener("load", sendPreview);
      window.removeEventListener("message", receiveReady);
    };
  }, [store, products, section]);
  const [useCollectionColors, setUseCollectionColors] = useState(
    !store.collectionBackgroundImage && !store.surfaceBackgroundImage,
  );
  const update = (k: keyof Store, v: string | number) =>
    setStore({ ...store, [k]: v });
  const clearDesignBackground = (
    field: "collectionBackgroundImage" | "surfaceBackgroundImage",
  ) => {
    const next = { ...store, [field]: "" };
    if (field === "surfaceBackgroundImage") next.surfaceStyle = "solid";
    setStore(next);
    setUseCollectionColors(
      !next.collectionBackgroundImage && !next.surfaceBackgroundImage,
    );
  };
  const useProductAsBackground = (product: Product) => {
    const media = productGallery(product)[0]?.image || product.image;
    if (!media) return;
    setStore({ ...store, collectionBackgroundImage: media });
    setUseCollectionColors(false);
    revealCatalogPart(".collection-stage");
  };
  const revealCatalogPart = (selector: string) => {
    requestAnimationFrame(() => {
      try {
        const frameWindow = catalogPreviewRef.current?.contentWindow;
        const frameDocument = catalogPreviewRef.current?.contentDocument;
        const target = frameDocument?.querySelector(selector) as HTMLElement | null;
        if (!frameWindow || !target) return;
        frameWindow.scrollTo({
          top: Math.max(0, target.offsetTop - frameWindow.innerHeight * 0.18),
          behavior: "smooth",
        });
      } catch {
        // La vista previa puede seguir usándose aunque el navegador bloquee el acceso al iframe.
      }
    });
  };
  const collectionVideo = isVideoMedia(store.collectionBackgroundImage);
  const catalogUrl = readableCatalogUrl(template);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=14&data=${encodeURIComponent(catalogUrl)}`;
  const typeItems = catalogTypes(
    products,
    store,
    store.heroImage || products[0]?.image || "",
  );
  const categoryBackgroundImage = categoryBackground(store.categorySettings);
  const categoryBackgroundColorValue = categoryBackgroundColor(store.categorySettings);
  const homeLayout = homeLayoutSettings(store.categorySettings);
  const promoAppearance = promoSettings(store.categorySettings);
  const productDisplay = productDisplaySettings(store.categorySettings);
  const catalogSearch = searchSettings(store.categorySettings, template);
  const updateSearch = (patch: Partial<typeof catalogSearch>) =>
    update("categorySettings", setSearchSettings(store.categorySettings, { ...catalogSearch, ...patch }));
  const updateProductDisplay = (patch: Partial<ProductDisplaySettings>) =>
    update(
      "categorySettings",
      setProductDisplaySettings(store.categorySettings, {
        ...productDisplay,
        ...patch,
      }),
    );
  const heroColors = heroColorSettings(store.categorySettings, store);
  const visualEffects = visualEffectsSettings(store.categorySettings, template);
  const audienceTabs = audienceTabsSettings(store.categorySettings);
  const applyCategoryBackgroundPreview = (image: string, color: string) => {
    requestAnimationFrame(() => {
      const document = catalogPreviewRef.current?.contentDocument;
      const panel = document?.querySelector(".clothing-category-panel") as HTMLElement | null;
      const tabs = document?.querySelector(".visual-category-tabs") as HTMLElement | null;
      if (panel) {
        panel.style.setProperty("--category-panel-bg", color || store.collectionBackgroundColor);
        panel.style.setProperty(
          "--category-panel-image",
          image ? `linear-gradient(#05080d99,#05080d99),url(${image})` : "none",
        );
      }
      if (tabs) {
        tabs.style.backgroundColor = color || store.collectionBackgroundColor;
        tabs.style.backgroundImage = image
          ? `linear-gradient(#05080d99,#05080d99),url(${image})`
          : "none";
      }
    });
  };
  const applyPromoPreview = (settings: PromoSettings, text = store.promoText) => {
    requestAnimationFrame(() => {
      const ticker = catalogPreviewRef.current?.contentDocument?.querySelector(".promo-ticker") as HTMLElement | null;
      if (!ticker) return;
      ticker.style.setProperty("--promo-bg", settings.background);
      ticker.style.setProperty("--promo-font", settings.font);
      ticker.style.setProperty("--promo-weight", String(settings.weight));
      ticker.style.setProperty("--promo-height", `${settings.height}px`);
      ticker.querySelectorAll("div > span").forEach((item) => { item.textContent = text; });
      ticker.querySelector(".promo-social-button")?.remove();
    });
  };
  const updatePromoAppearance = (patch: Partial<PromoSettings>) => {
    const next = { ...promoAppearance, ...patch };
    update(
      "categorySettings",
      setPromoSettings(store.categorySettings, next),
    );
    applyPromoPreview(next);
  };
  const updateHeroColors = (patch: Partial<HeroColorSettings>) => {
    const next = { ...heroColors, ...patch };
    update("categorySettings", setHeroColorSettings(store.categorySettings, next));
  };
  const downloadQr = async (themed: boolean) => {
    const response = await fetch(qrUrl);
    if (!response.ok) return;
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = document.createElement("canvas");
    const size = themed ? 1080 : 360;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (themed) {
      const background = store.backgroundColor || "#08152a";
      const accent = store.accent || "#168cff";
      const gradient = ctx.createLinearGradient(0, 0, size, size);
      gradient.addColorStop(0, background);
      gradient.addColorStop(1, accent);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = contrastText(background);
      for (let index = 0; index < 18; index += 1) {
        ctx.beginPath();
        ctx.arc((index * 179) % size, (index * 263) % size, 34 + (index % 4) * 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = contrastText(background);
      ctx.textAlign = "center";
      ctx.font = "900 58px Arial";
      ctx.fillText(store.name || "Mi catálogo", 540, 110);
      ctx.font = "700 28px Arial";
      ctx.fillText("ESCANEA Y DESCUBRE EL CATÁLOGO", 540, 165);
      ctx.fillStyle = "#ffffff";
      roundedRect(ctx, 150, 205, 780, 770, 56);
      ctx.fill();
      ctx.drawImage(bitmap, 220, 270, 640, 640);
      ctx.fillStyle = contrastText(background);
      ctx.font = "800 28px Arial";
      ctx.fillText("Compra fácil · Atención directa", 540, 1030);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(bitmap, 0, 0, size, size);
    }
    bitmap.close();
    const anchor = document.createElement("a");
    anchor.download = themed ? `qr-${template}-con-diseno.png` : `qr-${template}.png`;
    anchor.href = canvas.toDataURL("image/png");
    anchor.click();
  };
  const homeSectionOptions = [
    ["hero", "Portada"],
    ["promo", "Barra de anuncio"],
    ["categories", "Categorías"],
    ["footer", "Pie de página"],
  ] as const;
  const applyHomeLayoutPreview = (settings: HomeLayoutSettings, focusKey?: string) => {
    requestAnimationFrame(() => {
      const main = catalogPreviewRef.current?.contentDocument?.querySelector(
        "main.storefront",
      );
      if (!main) return;
      main.classList.remove("hero-size-compact", "hero-size-normal", "hero-size-large");
      main.classList.add(`hero-size-${settings.heroSize}`);
      for (const [key] of homeSectionOptions) {
        main.classList.toggle(`home-hide-${key}`, settings.hidden.includes(key));
      }
      if (focusKey) requestAnimationFrame(() => {
        const targets: Record<string, string> = {
          hero: settings.hidden.includes("hero") ? ".store-header" : ".store-hero,.clothing-entry",
          promo: ".promo-ticker",
          categories: ".category-tabs,.clothing-category-panel",
          footer: "footer",
        };
        main.querySelector(targets[focusKey])?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  };
  const updateHomeLayout = (patch: Partial<HomeLayoutSettings>, focusKey?: string) => {
    const next = { ...homeLayout, ...patch };
    update("categorySettings", setHomeLayoutSettings(store.categorySettings, next));
    applyHomeLayoutPreview(next, focusKey);
  };
  const applyVisualEffectsPreview = (settings: VisualEffectsSettings) => {
    requestAnimationFrame(() => {
      const main = catalogPreviewRef.current?.contentDocument?.querySelector(
        "main.storefront",
      );
      if (!main) return;
      main.classList.toggle("catalog-3d", settings.card3d);
      main.classList.toggle("sparkle-products", settings.productSparkles);
      main.classList.toggle("dia-hero", settings.heroReveal);
    });
  };
  const updateVisualEffects = (patch: Partial<VisualEffectsSettings>) => {
    const next = { ...visualEffects, ...patch };
    update(
      "categorySettings",
      setVisualEffectsSettings(store.categorySettings, next),
    );
    applyVisualEffectsPreview(next);
  };
  const updateAudienceTabs = (patch:Partial<AudienceTabsSettings>) => {
    update("categorySettings",setAudienceTabsSettings(store.categorySettings,{...audienceTabs,...patch}));
  };
  const saveTypeItems = (items: CatalogType[]) =>
    setStore({
      ...store,
      categorySettings: stringifyCategorySettings(
        items,
        categoryBackgroundImage,
        categoryBackgroundColorValue,
        store.categorySettings,
      ),
    });
  const updateType = (index: number, patch: Partial<CatalogType>) =>
    saveTypeItems(
      typeItems.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  const addType = () =>
    saveTypeItems([
      ...typeItems,
      { key: `NUEVO-${typeItems.length}`, label: "Nuevo tipo", image: "" },
    ]);
  const removeType = (index: number) =>
    saveTypeItems(typeItems.filter((_, i) => i !== index));
  const moveType = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= typeItems.length) return;
    const next = [...typeItems];
    [next[index], next[target]] = [next[target], next[index]];
    saveTypeItems(next);
  };
  const themes = [
    {
      name: "Editorial rosa",
      backgroundColor: "#25131c",
      surfaceColor: "#351826",
      accent: "#ff9abd",
      secondaryColor: "#ff5f9c",
      buttonColor: "#25d366",
      textColor: "#fff7fb",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      overlayStrength: 0.38,
    },
    {
      name: "Neón premium",
      backgroundColor: "#050714",
      surfaceColor: "#0d1428",
      accent: "#66e3ff",
      secondaryColor: "#725cff",
      buttonColor: "#20cf6a",
      textColor: "#f5f8ff",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-space)",
      overlayStrength: 0.52,
    },
    {
      name: "Gourmet",
      backgroundColor: "#121914",
      surfaceColor: "#19251e",
      accent: "#e3b96f",
      secondaryColor: "#e3b96f",
      buttonColor: "#25c86b",
      textColor: "#fff9ed",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-cormorant)",
      overlayStrength: 0.45,
    },
    {
      name: "Minimal crema",
      backgroundColor: "#eee8df",
      surfaceColor: "#fffaf4",
      accent: "#a64c69",
      secondaryColor: "#27242a",
      buttonColor: "#18b965",
      textColor: "#211d20",
      fontFamily: "var(--font-outfit)",
      headingFont: "var(--font-playfair)",
      overlayStrength: 0.08,
    },
  ];

  async function uploadStoreImage(
    field:
      | "logoUrl"
      | "heroImage"
      | "collectionBackgroundImage"
      | "surfaceBackgroundImage"
      | "backgroundImage",
    file?: File,
  ) {
    if (!file) return;
    if (field === "heroImage" && !(await isHorizontalHeroFile(file))) {
      alert(horizontalHeroMessage);
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await optimizeImageBeforeUpload(file));
      const response = await fetch("/api/upload?template=" + encodeURIComponent(new URLSearchParams(location.search).get("catalogo") || "ropa"), {
        method: "POST",
        body: form,
      });
      if (!response.ok)
        return alert(
          "No se pudo subir el archivo. Revisa el formato o el tamaño.",
        );
      const result = await response.json();
      const next = { ...store, [field]: String(result.url) };
      if (field === "surfaceBackgroundImage") next.surfaceStyle = "media";
      setStore(next);
      if (
        field === "collectionBackgroundImage" ||
        field === "surfaceBackgroundImage"
      )
        setUseCollectionColors(false);
    } finally {
      setUploading(false);
    }
  }
  async function uploadTypeImage(index: number, file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await optimizeImageBeforeUpload(file));
      const response = await fetch("/api/upload?template=" + encodeURIComponent(template), {
        method: "POST",
        body: form,
      });
      if (!response.ok) return alert("No se pudo subir la foto del tipo.");
      const result = await response.json();
      updateType(index, { image: String(result.url) });
    } finally {
      setUploading(false);
    }
  }
  async function uploadHeroMedia(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files);
    const horizontal = await horizontalHeroFiles(selected);
    if (horizontal.length !== selected.length) alert(horizontalHeroMessage);
    if (!horizontal.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of horizontal) {
        const form = new FormData();
        form.append("file", await optimizeImageBeforeUpload(file));
        const response = await fetch("/api/upload?template=" + encodeURIComponent(new URLSearchParams(location.search).get("catalogo") || "ropa"), { method: "POST", body: form });
        if (!response.ok) continue;
        const result = await response.json() as { url?: string };
        if (result.url) urls.push(String(result.url));
      }
      if (urls.length) setStore({ ...store, heroImage: urls.join("|||") });
      else alert("No se pudo subir la portada.");
    } finally {
      setUploading(false);
    }
  }
  async function uploadCategoryBackground(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await optimizeImageBeforeUpload(file));
      const response = await fetch("/api/upload?template=" + encodeURIComponent(template), { method: "POST", body: form });
      if (!response.ok) return alert("No se pudo subir el fondo de categorías.");
      const result = await response.json() as { url?: string };
      if (!result.url) return;
      setStore({
        ...store,
        categorySettings: stringifyCategorySettings(
          typeItems,
          String(result.url),
          categoryBackgroundColorValue,
          store.categorySettings,
        ),
      });
      applyCategoryBackgroundPreview(String(result.url), categoryBackgroundColorValue);
    } finally {
      setUploading(false);
    }
  }
  function clearCategoryBackground() {
    setStore({
      ...store,
      categorySettings: stringifyCategorySettings(
        typeItems,
        "",
        categoryBackgroundColorValue,
        store.categorySettings,
      ),
    });
    applyCategoryBackgroundPreview("", categoryBackgroundColorValue);
  }
  function updateCategoryBackgroundColor(value: string) {
    setStore({
      ...store,
      categorySettings: stringifyCategorySettings(
        typeItems,
        categoryBackgroundImage,
        value,
        store.categorySettings,
      ),
    });
    applyCategoryBackgroundPreview(categoryBackgroundImage, value);
  }
  function newProduct() {
    setEditing({
      id: 0,
      name: "",
      category: "NUEVO",
      description:
        template === "restaurantes" || template === "comida-rapida"
          ? "Descripción del plato"
          : "Tallas por consultar",
      price: 0,
      oldPrice: 0,
      image: "",
      options: [],
      whatsappMessage: "",
      active: true,
    });
  }
  function useColors() {
    setStore({
      ...store,
      collectionBackgroundImage: "",
      surfaceBackgroundImage: "",
      surfaceStyle: "solid",
    });
    setUseCollectionColors(true);
  }
  function dropProductAt(targetId: number) {
    if (draggedProductId === null || draggedProductId === targetId) return setDraggedProductId(null);
    const next = [...products];
    const from = next.findIndex((product) => product.id === draggedProductId);
    const to = next.findIndex((product) => product.id === targetId);
    if (from < 0 || to < 0) return setDraggedProductId(null);
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setDraggedProductId(null);
    reorderProducts(next);
  }
  const title =
    section === "quotes" ? "Cotizaciones" :
    section === "products"
      ? "Categorías y productos"
      : section === "design"
        ? "Diseño del catálogo"
        : section === "cover"
          ? "Portada del catálogo"
          : section === "layout"
            ? "Personalizar secciones"
          : section === "flyers"
            ? "Estudio de flyers"
            : section === "clients" ? "Clientes y subdominios" : "Redes y enlaces";

  return (
    <main className="admin-shell">
      {notice && <div className="toast">{notice}</div>}
      <aside className="admin-sidebar">
        <div className="admin-mark">
          {store.logoUrl ? (
            <img className="admin-brand-logo" {...imeramLogoProps(store)} src={store.logoUrl} alt={store.name} />
          ) : (
            <><i></i><b>{store.name}</b></>
          )}
          <small>PANEL ADMIN</small>
        </div>
        {!tenantMode && <label className="catalog-switcher">
          CATÁLOGO A EDITAR
          <select
            value={template}
            onChange={(e) =>
              (location.href = `/admin?catalogo=${e.target.value}`)
            }
          >
            {catalogMenuItems.map((item) => (
              <option value={item.key} key={item.key}>{item.label}</option>
            ))}
          </select>
        </label>}
        <nav>
          <button
            className={section === "cover" ? "active" : ""}
            onClick={() => setSection("cover")}
          >
            <span className="admin-nav-icon nav-home" aria-hidden="true"></span>
            <span>Portada</span>
          </button>
          <button
            className={section === "products" ? "active" : ""}
            onClick={() => setSection("products")}
          >
            <span className="admin-nav-icon nav-products" aria-hidden="true"></span>
            <span>Categorías y productos</span>
          </button>
          <button
            className={section === "design" ? "active" : ""}
            onClick={() => setSection("design")}
          >
            <span className="admin-nav-icon nav-design" aria-hidden="true"></span>
            <span>Diseño</span>
          </button>
          <button
            className={section === "layout" ? "active" : ""}
            onClick={() => setSection("layout")}
          >
            <span className="admin-nav-icon nav-customize" aria-hidden="true"></span>
            <span>Personalizar</span>
          </button>
          <button
            className={section === "flyers" ? "active" : ""}
            onClick={() => setSection("flyers")}
          >
            <span className="admin-nav-icon nav-flyers" aria-hidden="true"></span>
            <span>Crear flyers</span>
          </button>
          {store.slug === "imeram" && <button className={section === "quotes" ? "active" : ""} onClick={() => setSection("quotes")}>
            <span aria-hidden="true">▤</span><span>Cotizaciones</span>
          </button>}
          <button
            className={section === "whatsapp" ? "active" : ""}
            onClick={() => setSection("whatsapp")}
          >
            <span className="admin-nav-icon nav-social" aria-hidden="true"></span>
            <span>Redes</span>
          </button>
          {typeof window !== "undefined" && location.hostname.startsWith("creador.") && <button className={section === "clients" ? "active" : ""} onClick={() => setSection("clients")}>
            <span className="admin-nav-icon nav-products" aria-hidden="true"></span>
            <span>Clientes y subdominios</span>
          </button>}
        </nav>
        <button className="view-store" onClick={close}>
          ← Ver catálogo
        </button>
      </aside>
      <section className="admin-content">
        <header>
          <div>
            <small>
              ADMINISTRACIÓN · {store.slug === "imeram" ? "FERRETERÍA" : templates[template].label.toUpperCase()}
            </small>
            <h1>{title}</h1>
          </div>
        </header>

        {store.slug === "imeram" && section === "quotes" && <ImeramQuotes key={store.id} storeId={store.id} products={products} />}
        {section === "cover" && (
          <form
            className={`cover-studio cover-studio-v2 preview-${previewDevice}`}
            onSubmit={saveSettings}
          >
            <div className="preview-device-toolbar">
              <div>
                <small>VISTA PREVIA RESPONSIVE</small>
                <b>Así se verá tu tienda</b>
              </div>
              <div
                className="preview-device-switch"
                role="group"
                aria-label="Tamaño de vista previa"
              >
                <button
                  type="button"
                  className={previewDevice === "mobile" ? "active" : ""}
                  aria-pressed={previewDevice === "mobile"}
                  onClick={() => setPreviewDevice("mobile")}
                >
                  <span className="preview-device-icon device-mobile" aria-hidden="true" /> Celular
                </button>
                <button
                  type="button"
                  className={previewDevice === "desktop" ? "active" : ""}
                  aria-pressed={previewDevice === "desktop"}
                  onClick={() => setPreviewDevice("desktop")}
                >
                  <span className="preview-device-icon device-desktop" aria-hidden="true" /> Escritorio
                </button>
              </div>
            </div>
            <div className="real-store-preview">
              <div className="real-store-screen">
                <iframe
                  ref={catalogPreviewRef}
                  src={catalogPath(template)}
                  title={`Vista real de ${templates[template].label}`}
                />
              </div>
            </div>
            <section
              className="admin-card media-upload-bar"
              onFocusCapture={() => revealCatalogPart(".store-header")}
              onClickCapture={() => revealCatalogPart(".store-header")}
            >
              <div>
                <small>ARCHIVOS DE PORTADA</small>
                <h2>Carga y mira el resultado al instante</h2>
              </div>
              <div className="media-upload-actions">
                <UploadButton
                  label="Cargar logo"
                  hint="PNG, JPG o WebP"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploading}
                  change={(file) => uploadStoreImage("logoUrl", file)}
                />
                <UploadButton
                  label="Cargar portada"
                  hint="Imagen o video"
                  accept="image/png,image/jpeg,image/webp,video/mp4"
                  disabled={uploading}
                  change={(file) => uploadStoreImage("heroImage", file)}
                />
                <label className="upload-action cover-carousel-upload"><b>Cargar carrusel</b><small>Solo horizontales · varias imágenes o videos</small><input type="file" multiple accept="image/png,image/jpeg,image/webp,video/mp4" disabled={uploading} onChange={e=>uploadHeroMedia(e.target.files)}/></label>
              </div>
            </section>
            {products.some((product) => product.active && product.image) && (
              <section className="admin-card product-background-picker">
                <div><small>USAR UN PRODUCTO</small><h2>Escoge una foto del catálogo como fondo</h2><p>El cambio se refleja de inmediato en la vista previa.</p></div>
                <div className="product-background-picker-grid">
                  {products.filter((product) => product.active && product.image).map((product) => {
                    const media = productGallery(product)[0]?.image || product.image;
                    return <button type="button" key={product.id} className={store.collectionBackgroundImage === media ? "active" : ""} onClick={() => useProductAsBackground(product)}><ProductMedia src={media} alt={product.name} loading="lazy" decoding="async"/><span>{product.name}</span></button>;
                  })}
                </div>
              </section>
            )}
            <div className="admin-card cover-preview-card">
              <div className="admin-card-title">
                <div>
                  <b>Vista previa en vivo</b>
                  <span>
                    El logo y la portada aparecen aquí apenas terminan de
                    cargar.
                  </span>
                </div>
              </div>
              <section
                className="admin-cover-preview"
                style={{
                  backgroundImage: `linear-gradient(90deg,rgba(4,7,12,.88),rgba(4,7,12,.2)),url(${store.heroImage})`,
                }}
              >
                {store.logoUrl ? (
                  <img {...imeramLogoProps(store)} src={store.logoUrl} alt="Logo" />
                ) : (
                  <b
                    className="cover-logo-fallback"
                    style={{ fontFamily: store.storeNameFont }}
                  >
                    {store.name}
                  </b>
                )}
                {store.heroEyebrow && <small style={{ fontFamily: store.heroEyebrowFont, color: heroColors.eyebrow }}>{store.heroEyebrow}</small>}
                {store.catalogTitle && <h2 style={{ fontFamily: store.heroFont, color: heroColors.title }}>{store.catalogTitle}</h2>}
                {store.heroHighlight && <em style={{ fontFamily: store.heroHighlightFont, color: heroColors.highlight }}>{store.heroHighlight}</em>}
                {store.heroDescription && <p style={{ fontFamily: store.heroDescriptionFont, color: heroColors.description }}>{store.heroDescription}</p>}
                {store.heroCtaLabel && <span
                  style={{
                    background: store.heroButtonColor,
                    color: contrastText(store.heroButtonColor),
                    fontFamily: store.heroCtaFont,
                  }}
                >
                  {store.heroCtaLabel} →
                </span>}
              </section>
            </div>
            <div
              className="admin-card cover-fields cover-text-editor"
              onFocusCapture={() => revealCatalogPart(".store-hero, .clothing-entry")}
            >
              <div>
                <small>TEXTOS Y FUENTES</small>
                <h2>Edita lo que aparece en la portada</h2>
                <p>Cada cambio se refleja directamente en la vista previa.</p>
              </div>
              <CoverTextBackdropToggle checked={heroColors.textBackdrop} change={(textBackdrop) => updateHeroColors({ textBackdrop })} />
              <div className="cover-text-control">
                <label>
                  Texto pequeño superior
                  <input
                    value={store.heroEyebrow}
                    onChange={(e) => update("heroEyebrow", e.target.value)}
                    placeholder="NUEVA TEMPORADA"
                  />
                </label>
                <FontSelect
                  label="Tipografía del texto superior"
                  value={store.heroEyebrowFont}
                  change={(v) => update("heroEyebrowFont", v)}
                />
                <ColorField label="Color del texto superior" value={heroColors.eyebrow} change={(eyebrow) => updateHeroColors({ eyebrow })} />
              </div>
              <div className="cover-text-control">
                <label>
                  Título principal
                  <input
                    value={store.catalogTitle}
                    onChange={(e) => update("catalogTitle", e.target.value)}
                    placeholder="NUEVA COLECCIÓN"
                  />
                </label>
                <FontSelect
                  label="Tipografía del título"
                  value={store.heroFont}
                  change={(v) => update("heroFont", v)}
                />
                <ColorField label="Color del título" value={heroColors.title} change={(title) => updateHeroColors({ title })} />
              </div>
              <div className="cover-text-control">
                <label>
                  Texto destacado o año
                  <input
                    value={store.heroHighlight}
                    onChange={(e) => update("heroHighlight", e.target.value)}
                    placeholder="2026"
                  />
                </label>
                <FontSelect
                  label="Tipografía del destacado"
                  value={store.heroHighlightFont}
                  change={(v) => update("heroHighlightFont", v)}
                />
                <ColorField label="Color del destacado" value={heroColors.highlight} change={(highlight) => updateHeroColors({ highlight })} />
              </div>
              <div className="cover-text-control">
                <label>
                  Descripción
                  <textarea
                    rows={3}
                    value={store.heroDescription}
                    onChange={(e) => update("heroDescription", e.target.value)}
                    placeholder="Escribe una frase que invite a comprar."
                  />
                </label>
                <FontSelect
                  label="Tipografía de la descripción"
                  value={store.heroDescriptionFont}
                  change={(v) => update("heroDescriptionFont", v)}
                />
                <ColorField label="Color de la descripción" value={heroColors.description} change={(description) => updateHeroColors({ description })} />
              </div>
              <div className="cover-text-control">
                <label>
                  Texto del botón
                  <input
                    value={store.heroCtaLabel}
                    onChange={(e) => update("heroCtaLabel", e.target.value)}
                    placeholder="Ver colección"
                  />
                </label>
                <FontSelect
                  label="Tipografía del botón"
                  value={store.heroCtaFont}
                  change={(v) => update("heroCtaFont", v)}
                />
              </div>
              <section className="promo-appearance-editor">
                <label className="promo-text-editor">
                  Editar texto de la barra
                  <input
                    value={store.promoText}
                    maxLength={180}
                    onChange={(e) => {
                      update("promoText", e.target.value);
                      applyPromoPreview(promoAppearance, e.target.value);
                    }}
                    placeholder="Ejemplo: Oferta especial · Pide hoy por WhatsApp"
                  />
                </label>
                <FontSelect
                  label="Tipografía de la barra"
                  value={promoAppearance.font}
                  change={(font) => updatePromoAppearance({ font })}
                />
                <label>
                  Grosor del texto
                  <select value={promoAppearance.weight} onChange={(event) => updatePromoAppearance({ weight: Number(event.target.value) })}>
                    <option value={400}>Normal</option>
                    <option value={600}>Seminegrita</option>
                    <option value={700}>Negrita</option>
                    <option value={800}>Extra negrita</option>
                    <option value={900}>Máximo</option>
                  </select>
                </label>
                <label>
                  Grosor / alto de la barra
                  <select value={promoAppearance.height} onChange={(event) => updatePromoAppearance({ height: Number(event.target.value) })}>
                    <option value={30}>Delgada</option>
                    <option value={38}>Normal</option>
                    <option value={48}>Gruesa</option>
                    <option value={58}>Muy gruesa</option>
                  </select>
                </label>
                <ColorField
                  label="Color de fondo de la barra"
                  value={promoAppearance.background}
                  change={(background) => updatePromoAppearance({ background })}
                />
              </section>
              <div className="cover-cta-editor">
                <ButtonStyleSelect
                  label="Estilo del botón Ver catálogo"
                  value={store.heroButtonStyle}
                  change={(v) => update("heroButtonStyle", v)}
                />
                <ColorField
                  label="Color del botón Ver catálogo"
                  value={store.heroButtonColor}
                  change={(v) => update("heroButtonColor", v)}
                />
              </div>
              <button className="admin-primary save-cover" disabled={uploading}>
                Guardar portada
              </button>
            </div>
          </form>
        )}

        {section === "clients" && !tenantMode && (
          <section className="tenant-manager">
            <form className="admin-card tenant-create" onSubmit={createClient}>
              <small>PANEL MAESTRO</small><h2>Crear catálogo para un cliente</h2>
              <p>Cada cliente tendrá un subdominio, un solo rubro y un administrador independiente.</p>
              <label>Nombre del negocio<input required value={clientDraft.name} onChange={(e) => setClientDraft({...clientDraft,name:e.target.value})} /><small>También será su usuario, en minúsculas y sin espacios.</small></label>
              <label>Subdominio<div className="tenant-slug"><input required minLength={3} placeholder="cliente" value={clientDraft.slug} onChange={(e) => setClientDraft({...clientDraft,slug:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"")})} /><b>.micatálogo.shop</b></div></label>
              <label>Rubro<select value={clientDraft.templateKey} onChange={(e) => setClientDraft({...clientDraft,templateKey:e.target.value})}>{catalogMenuItems.map((item) => <option value={item.key} key={item.key}>{item.label}</option>)}</select></label>
              <label>Contraseña inicial<input required minLength={12} maxLength={128} type="password" autoComplete="new-password" value={clientDraft.password} onChange={(e) => setClientDraft({...clientDraft,password:e.target.value})} /><small>Mínimo 12 caracteres.</small></label>
              <button className="admin-primary" disabled={creatingClient}>{creatingClient ? "Creando…" : "Crear cliente y subdominio"}</button>
              {clientCreateError && <p className="tenant-create-error" role="alert">{clientCreateError}</p>}
            </form>
            <section className="admin-card tenant-list"><h2>Clientes creados</h2>{clients.map((client) => <article key={client.id}><div><b>{client.name}</b><span>{client.slug}.micatálogo.shop · {templates[client.templateKey as TemplateKey]?.label || client.templateKey}</span></div><a href={`https://${client.slug}.micatálogo.shop`} target="_blank">Ver catálogo</a><a href={`https://${client.slug}.micatálogo.shop/admin`} target="_blank">Abrir administrador</a><button type="button" className="tenant-delete" onClick={() => removeClient(client)}>Eliminar</button></article>)}</section>
          </section>
        )}

        {section === "layout" && (
          <form className={`layout-customizer preview-${previewDevice}`} onSubmit={saveSettings}>
            <section className="admin-card layout-preview-card">
              <div className="admin-card-title">
                <div>
                  <b>Vista previa en vivo</b>
                  <span>Activa o desactiva elementos y mira el cambio al instante.</span>
                </div>
                <div className="preview-device-switch">
                  <button
                    type="button"
                    className={previewDevice === "mobile" ? "active" : ""}
                    onClick={() => setPreviewDevice("mobile")}
                  >
                    <span className="preview-device-icon device-mobile" aria-hidden="true" /> Celular
                  </button>
                  <button
                    type="button"
                    className={previewDevice === "desktop" ? "active" : ""}
                    onClick={() => setPreviewDevice("desktop")}
                  >
                    <span className="preview-device-icon device-desktop" aria-hidden="true" /> Escritorio
                  </button>
                </div>
              </div>
              <div className="real-store-preview">
                <div className="real-store-screen">
                  <iframe
                    ref={catalogPreviewRef}
                    src={catalogPath(template)}
                    onLoad={() => {
                      applyHomeLayoutPreview(homeLayout);
                      applyPromoPreview(promoAppearance);
                      applyVisualEffectsPreview(visualEffects);
                    }}
                    title={`Vista previa de ${templates[template].label}`}
                  />
                </div>
              </div>
            </section>

            <section className="admin-card home-layout-editor">
              <div>
                <small>PERSONALIZAR SECCIONES</small>
                <h2>Elementos visibles</h2>
                <p>Si desactivas una opción, desaparece inmediatamente de la vista previa.</p>
              </div>
              <label>
                Tamaño de portada
                <select
                  value={homeLayout.heroSize}
                  onChange={(event) =>
                    updateHomeLayout({
                      heroSize: event.target.value as HomeLayoutSettings["heroSize"],
                    }, "hero")
                  }
                >
                  <option value="compact">Compacta</option>
                  <option value="normal">Normal</option>
                  <option value="large">Grande</option>
                </select>
              </label>
              <div className="home-section-toggles">
                {homeSectionOptions.map(([key, label]) => {
                  const visible = !homeLayout.hidden.includes(key);
                  return (
                    <label key={key}>
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={visible}
                        onChange={(event) =>
                          updateHomeLayout({
                            hidden: event.target.checked
                              ? homeLayout.hidden.filter((item) => item !== key)
                              : [...homeLayout.hidden, key],
                          }, key)
                        }
                      />
                    </label>
                  );
                })}
                <label>
                  <span>Carrito de compras</span>
                  <input
                    type="checkbox"
                    checked={cartSettings(store.categorySettings).enabled}
                    onChange={(event) => {
                      update("categorySettings", setCartSettings(store.categorySettings, event.target.checked));
                      requestAnimationFrame(() => {
                        const frame = catalogPreviewRef.current;
                        if (frame) frame.src = frame.src;
                      });
                    }}
                  />
                </label>
              </div>
              <div className="audience-tabs-editor">
                <div><small>FILTROS POR GÉNERO</small><h2>Selector por tipo de público</h2><p>Actívalo para asignar cada producto a Todos, Hombre o Mujer.</p></div>
                <label className="audience-feature-toggle"><span>Activar filtros por género</span><input type="checkbox" checked={audienceTabs.enabled} onChange={(event)=>updateAudienceTabs({enabled:event.target.checked})}/></label>
                {audienceTabs.enabled && <>
                  <div className="audience-label-fields"><label>Texto 1<input value={audienceTabs.allLabel} maxLength={24} onChange={(event)=>updateAudienceTabs({allLabel:event.target.value})}/></label><label>Texto 2<input value={audienceTabs.menLabel} maxLength={24} onChange={(event)=>updateAudienceTabs({menLabel:event.target.value})}/></label><label>Texto 3<input value={audienceTabs.womenLabel} maxLength={24} onChange={(event)=>updateAudienceTabs({womenLabel:event.target.value})}/></label></div>
                </>}
              </div>
              <div className="search-editor-fields">
                <label>
                  Texto dentro del buscador
                  <input
                    value={catalogSearch.text}
                    maxLength={80}
                    onChange={(event) => updateSearch({ text: event.target.value })}
                    placeholder="Buscar producto..."
                  />
                </label>
                <ColorField
                  label="Color del texto del buscador"
                  value={catalogSearch.color}
                  change={(color) => updateSearch({ color })}
                  hideValue
                />
              </div>
              {homeLayout.hidden.includes("hero") && (
                <ColorField
                  label="Color del espacio propio del logo"
                  value={heroColors.logoStripBackground}
                  change={(logoStripBackground) => updateHeroColors({ logoStripBackground })}
                />
              )}
              <div className="home-section-toggles">
                <label>
                  <span>Luz detrás del logo</span>
                  <input
                    type="checkbox"
                    checked={heroColors.logoGlow}
                    onChange={(event) => updateHeroColors({ logoGlow: event.target.checked })}
                  />
                </label>
              </div>
              <div>
                <small>EFECTOS VISUALES</small>
                <h2>Efectos activables</h2>
                <p>Activa solo los que encajen con el estilo de este catálogo.</p>
              </div>
              <div className="home-section-toggles">
                <label>
                  <span>Profundidad 3D en productos</span>
                  <input type="checkbox" checked={visualEffects.card3d} onChange={(event) => updateVisualEffects({ card3d: event.target.checked })} />
                </label>
                <label>
                  <span>Destellos en títulos de productos</span>
                  <input type="checkbox" checked={visualEffects.productSparkles} onChange={(event) => updateVisualEffects({ productSparkles: event.target.checked })} />
                </label>
                <label>
                  <span>Revelado de color en portada</span>
                  <input type="checkbox" checked={visualEffects.heroReveal} onChange={(event) => updateVisualEffects({ heroReveal: event.target.checked })} />
                </label>
              </div>
              <button className="admin-primary">Guardar personalización</button>
            </section>
          </form>
        )}

        {section === "products" && (
          <div className="catalog-products-section">
            <div className="product-actions-bar">
              <button
                type="button"
                className="admin-primary add-product-action"
                onClick={newProduct}
              >
                + Agregar producto
              </button>
            </div>
            <form
              className="admin-card catalog-type-editor"
              onSubmit={saveSettings}
            >
              <div className="catalog-type-head">
                <div>
                  <b>Tipos que salen al entrar</b>
                  <span>
                    Edita los círculos: texto, foto y cantidad de tipos.
                  </span>
                </div>
                <button type="button" onClick={addType}>
                  + Agregar tipo
                </button>
              </div>
              <div className="product-display-admin">
                <label className="catalog-option-toggle">
                  <span>
                    <b>Mostrar tallas en el catálogo</b>
                    <small>Desactívalo para motos, servicios y productos sin talla.</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={productDisplay.sizesEnabled}
                    onChange={(event) =>
                      updateProductDisplay({ sizesEnabled: event.target.checked })
                    }
                  />
                </label>
              </div>
              <div className="category-background-editor">
                <div
                  className="category-background-preview"
                  style={{
                    backgroundColor: categoryBackgroundColorValue || "#05080d",
                    backgroundImage: categoryBackgroundImage
                      ? `url(${categoryBackgroundImage})`
                      : undefined,
                  }}
                >
                  {!categoryBackgroundImage && <span>Fondo de categorías</span>}
                </div>
                <div>
                  <b>Fondo exclusivo de Categorías</b>
                  <small>No cambia la portada ni el fondo de los productos.</small>
                  <ColorField
                    label="Color del fondo de Categorías"
                    value={categoryBackgroundColorValue || "#05080d"}
                    change={updateCategoryBackgroundColor}
                  />
                  <label className="type-photo-upload">
                    Elegir fondo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      disabled={uploading}
                      onChange={(e) => uploadCategoryBackground(e.target.files?.[0])}
                    />
                  </label>
                  {categoryBackgroundImage && (
                    <button type="button" className="remove-type" onClick={clearCategoryBackground}>
                      Quitar fondo
                    </button>
                  )}
                </div>
              </div>
              <div className="catalog-type-grid">
                {typeItems.map((item, index) => (
                  <article key={`${item.key}-${index}`}>
                    <div>
                      {item.image ? (
                        <img src={item.image} alt={item.label} />
                      ) : (
                        <span>Foto</span>
                      )}
                    </div>
                    <label>
                      Texto visible
                      <input
                        value={item.label}
                        onChange={(e) => updateType(index, { label: e.target.value })}
                      />
                    </label>
                    <label>
                      Categoría que filtra
                      <input
                        value={item.key}
                        disabled={item.key === "TODOS"}
                        onChange={(e) =>
                          updateType(index, { key: e.target.value.toUpperCase() })
                        }
                      />
                      <small>Esta categoría aparecerá al editar los productos.</small>
                    </label>
                    <label className="type-photo-upload">
                      Elegir foto
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) =>
                          uploadTypeImage(index, e.target.files?.[0])
                        }
                      />
                    </label>
                    <ColorField
                      label="Color del tipo"
                      value={item.color || "#e9f0f8"}
                      change={(color) => updateType(index, { color })}
                    />
                    {item.key !== "TODOS" && (
                      <button
                        type="button"
                        className="remove-type"
                        onClick={() => removeType(index)}
                      >
                        Quitar tipo
                      </button>
                    )}
                  </article>
                ))}
              </div>
              <button className="admin-primary save-types" disabled={uploading}>
                Guardar tipos
              </button>
            </form>
            <div className="admin-card">
              <div className="admin-card-title">
                <b>{products.length} productos</b>
                <span>Edita fotos, datos, variantes y disponibilidad.</span>
              </div>
              <div className="product-list">
                {products.map((p) => {
                  const gallery = productGallery(p);
                  return (
                    <article
                      key={p.id}
                      draggable
                      className={draggedProductId === p.id ? "dragging-product" : ""}
                      onDragStart={() => setDraggedProductId(p.id)}
                      onDragEnd={() => setDraggedProductId(null)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={() => dropProductAt(p.id)}
                    >
                      <button type="button" className="product-drag-handle" aria-label={`Arrastrar ${p.name}`}>⋮⋮</button>
                      <AdminProductGallery product={p} />
                      <div>
                        <b>{p.name}</b>
                        <span>
                          {p.category} · S/ {p.price} · {gallery.length}{" "}
                          {gallery.length === 1 ? "foto" : "colores"} ·{" "}
                          {p.active ? "Visible" : "Oculto"}
                        </span>
                      </div>
                      <button onClick={() => setEditing(p)}>Editar</button>
                      <button
                        className="danger"
                        onClick={() => removeProduct(p)}
                      >
                        Eliminar
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {section === "design" && (
          <form
            className={`design-workspace preview-${previewDevice}`}
            onSubmit={saveSettings}
          >
            <div className="preview-device-toolbar">
              <div>
                <small>VISTA PREVIA RESPONSIVE</small>
                <b>Fondo y ventana del producto</b>
              </div>
              <div
                className="preview-device-switch"
                role="group"
                aria-label="Tamaño de vista previa"
              >
                <button
                  type="button"
                  className={previewDevice === "mobile" ? "active" : ""}
                  aria-pressed={previewDevice === "mobile"}
                  onClick={() => setPreviewDevice("mobile")}
                >
                  <span className="preview-device-icon device-mobile" aria-hidden="true" /> Celular
                </button>
                <button
                  type="button"
                  className={previewDevice === "desktop" ? "active" : ""}
                  aria-pressed={previewDevice === "desktop"}
                  onClick={() => setPreviewDevice("desktop")}
                >
                  <span className="preview-device-icon device-desktop" aria-hidden="true" /> Escritorio
                </button>
              </div>
            </div>
            <section className="admin-card media-upload-bar">
              <div>
                <small>ARCHIVOS DEL DISEÑO</small>
                <h2>Carga los fondos y revísalos en la vista previa</h2>
              </div>
              <div className="media-upload-actions">
                <div className="background-upload-option">
                  <UploadButton
                    label="Fondo de productos"
                    hint="Imagen, GIF o MP4"
                    accept="image/png,image/jpeg,image/webp,image/gif,video/mp4"
                    disabled={uploading}
                    change={(file) =>
                      uploadStoreImage("collectionBackgroundImage", file)
                    }
                  />
                  {store.collectionBackgroundImage && (
                    <button
                      type="button"
                      className="remove-uploaded-background"
                      onClick={() => clearDesignBackground("collectionBackgroundImage")}
                    >
                      Eliminar fondo cargado
                    </button>
                  )}
                </div>
                <div className="background-upload-option">
                  <UploadButton
                    label="Fondo de ventanas"
                    hint="Imagen o GIF"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    disabled={uploading}
                    change={(file) =>
                      uploadStoreImage("surfaceBackgroundImage", file)
                    }
                  />
                  {store.surfaceBackgroundImage && (
                    <button
                      type="button"
                      className="remove-uploaded-background"
                      onClick={() => clearDesignBackground("surfaceBackgroundImage")}
                    >
                      Eliminar fondo cargado
                    </button>
                  )}
                </div>
              </div>
            </section>
            <section className="admin-card collection-designer">
              <div className="collection-designer-head">
                <div>
                  <small>VISTA PREVIA EN VIVO</small>
                  <h2>Fondo y ventana del producto</h2>
                  <p>Los archivos cargados aparecen directamente aquí.</p>
                </div>
              </div>
              <div className="collection-designer-grid">
                <section
                  className={`collection-admin-preview collection-motion-${store.collectionMotion}`}
                  style={
                    {
                      "--collection-bg": store.collectionBackgroundColor,
                      "--collection-image":
                        store.collectionBackgroundImage && !collectionVideo
                          ? `url(${optimizedCatalogImage(store.collectionBackgroundImage)})`
                          : "none",
                      "--collection-overlay": store.collectionBackgroundImage
                        ? store.collectionOverlayStrength
                        : 0,
                      "--surface": store.surfaceColor,
                      "--accent": store.accent,
                    } as React.CSSProperties
                  }
                >
                  {collectionVideo && (
                    <>
                      <video
                        className="collection-background-video"
                        src={store.collectionBackgroundImage}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        aria-hidden="true"
                      />
                      <span
                        className="collection-video-overlay"
                        aria-hidden="true"
                      ></span>
                    </>
                  )}
                  <i className="collection-light light-one"></i>
                  <i className="collection-light light-two"></i>
                  <div
                    className={`collection-preview-card surface-preview-${store.surfaceStyle}`}
                    style={
                      {
                        "--surface-image": store.surfaceBackgroundImage
                          ? `url(${store.surfaceBackgroundImage})`
                          : "none",
                      } as React.CSSProperties
                    }
                  >
                    <span></span>
                    <div className="collection-preview-actions">
                      <button
                        type="button"
                        className={`preview-product-button preview-button-${store.secondaryButtonStyle}`}
                        style={{
                          "--preview-button-color": store.secondaryColor,
                          "--preview-button-text": contrastText(store.secondaryColor),
                          background: store.secondaryColor,
                          color: contrastText(store.secondaryColor),
                        } as React.CSSProperties}
                      >
                        {productDisplay.galleryButtonLabel || "Ver colores"}
                      </button>
                    </div>
                    <b>Vista del modelo</b>
                    <small>S/ 69</small>
                    <div className="collection-preview-actions">
                      <button
                        type="button"
                        className={`preview-product-button preview-button-${store.buttonStyle}`}
                        style={{
                          background: store.buttonColor,
                          color: contrastText(store.buttonColor),
                        }}
                      >
                        Pedir por WhatsApp
                      </button>
                    </div>
                  </div>
                </section>
                <div className="collection-designer-fields">
                  <button
                    type="button"
                    className="use-colors-button"
                    onClick={useColors}
                  >
                    Quitar fondos y usar colores
                  </button>
                  {useCollectionColors && (
                    <div className="collection-color-pair">
                      <ColorField
                        label="Color del fondo de productos"
                        value={store.collectionBackgroundColor}
                        change={(v) => update("collectionBackgroundColor", v)}
                      />
                      <ColorField
                        label="Color de la ventana del modelo"
                        value={store.surfaceColor}
                        change={(v) => update("surfaceColor", v)}
                      />
                    </div>
                  )}
                  <label>
                    Animación del fondo
                    <select
                      value={store.collectionMotion}
                      onChange={(e) =>
                        update("collectionMotion", e.target.value)
                      }
                    >
                      <option value="none">Sin movimiento</option>
                      <option value="gradient">Luces en movimiento</option>
                      <option value="float">Burbujas flotantes</option>
                      <option value="zoom">Imagen con zoom suave</option>
                      <option value="aurora">Aurora de colores</option>
                      <option value="waves">Ondas luminosas</option>
                      <option value="grid">Cuadrícula futurista</option>
                      <option value="blinking-squares">
                        Cuadros parpadeantes
                      </option>
                      <option value="pulse">Pulso de color</option>
                      <option value="drift">Imagen flotante</option>
                    </select>
                  </label>
                  <label>
                    Estilo de las ventanas
                    <select
                      value={store.surfaceStyle}
                      onChange={(e) => update("surfaceStyle", e.target.value)}
                    >
                      <option value="solid">Color sólido</option>
                      <option value="gradient">Degradado moderno</option>
                      <option value="glass">Vidrio translúcido</option>
                      <option value="media">Archivo cargado</option>
                      <option value="transparent">Transparente</option>
                    </select>
                  </label>
                  <div className="mobile-promo-controls">
                    <label>
                      Productos por fila en celular
                      <select
                        value={store.mobileColumns}
                        onChange={(e) =>
                          update("mobileColumns", Number(e.target.value))
                        }
                      >
                        <option value={1}>1 producto grande</option>
                        <option value={2}>2 productos compactos</option>
                      </select>
                    </label>
                  </div>
                  {store.collectionBackgroundImage && (
                    <label>
                      Oscurecer fondo{" "}
                      <output>
                        {Math.round(store.collectionOverlayStrength * 100)}%
                      </output>
                      <input
                        className="range-control"
                        type="range"
                        min="0"
                        max="0.85"
                        step="0.05"
                        value={store.collectionOverlayStrength}
                        onChange={(e) =>
                          update(
                            "collectionOverlayStrength",
                            Number(e.target.value),
                          )
                        }
                      />
                    </label>
                  )}
                  <section className="design-button-editor">
                    <div>
                      <small>BOTONES DE LA VENTANA</small>
                      <h3>Edita los botones que aparecen en los productos</h3>
                    </div>
                    <label className="gallery-button-text-editor">
                      Texto del botón de galería
                      <input
                        value={productDisplay.galleryButtonLabel}
                        maxLength={32}
                        placeholder="Ver más"
                        onChange={(event) => updateProductDisplay({ galleryButtonLabel: event.target.value })}
                      />
                      <small>Este texto se aplica en Todos, Hombre y Mujer.</small>
                    </label>
                    <div>
                      <ButtonStyleSelect
                        label="Diseño del botón Ver colores"
                        value={store.secondaryButtonStyle}
                        change={(v) => update("secondaryButtonStyle", v)}
                      />
                      <ColorField
                        label="Color Ver colores (todas las tarjetas)"
                        value={store.secondaryColor}
                        change={(v) => update("secondaryColor", v)}
                      />
                    </div>
                    <div>
                      <ButtonStyleSelect
                        label="Estilo Pedir por WhatsApp"
                        value={store.buttonStyle}
                        change={(v) => update("buttonStyle", v)}
                      />
                      <ColorField
                        label="Color Pedir por WhatsApp"
                        value={store.buttonColor}
                        change={(v) => update("buttonColor", v)}
                      />
                    </div>
                  </section>
                </div>
              </div>
            </section>
            <section className="visual-studio merged-appearance">
              <div className="admin-card preview-card">
                <div className="preview-title">
                  <b>Vista previa de tipografías</b>
                  <span>Textos y botones</span>
                </div>
                <div
                  className="theme-preview advanced"
                  style={{
                    backgroundColor: store.backgroundColor,
                    backgroundImage: `linear-gradient(rgba(4,7,12,${store.overlayStrength}),rgba(4,7,12,${Math.min(0.95, store.overlayStrength + 0.08)})),${store.backgroundImage ? `url(${store.backgroundImage})` : "none"}`,
                    fontFamily: store.fontFamily,
                    color: store.textColor,
                  }}
                >
                  <span style={{ color: store.accent }}>NUEVA EXPERIENCIA</span>
                  <strong style={{ fontFamily: store.heroFont }}>
                    {store.catalogTitle}
                  </strong>
                  <div
                    className="mini-product-window"
                    style={{ background: store.surfaceColor }}
                  >
                    <b style={{ fontFamily: store.productFont }}>
                      Nombre del modelo
                    </b>
                    <strong style={{ fontFamily: store.priceFont }}>
                      S/ 69
                    </strong>
                    <button
                      type="button"
                      style={{
                        background: store.buttonColor,
                        color: contrastText(store.buttonColor),
                        fontFamily: store.buttonFont,
                      }}
                    >
                      PEDIR AHORA
                    </button>
                  </div>
                </div>
              </div>
              <div className="admin-card design-card">
                <div>
                  <small>TIPOGRAFÍAS Y BOTONES</small>
                  <h2>Personaliza cada sector</h2>
                </div>
                <div className="theme-presets">
                  {themes.map((theme) => (
                    <button
                      type="button"
                      key={theme.name}
                      onClick={() => setStore({ ...store, ...theme })}
                    >
                      <i
                        style={{
                          background: `linear-gradient(135deg,${theme.backgroundColor} 50%,${theme.secondaryColor} 50%)`,
                        }}
                      ></i>
                      <span>{theme.name}</span>
                    </button>
                  ))}
                </div>
                <div className="design-section">
                  <b>Tipografía por sector</b>
                  <div className="font-sector-grid">
                    <FontSelect
                      label="Texto general"
                      value={store.fontFamily}
                      change={(v) => update("fontFamily", v)}
                    />
                    <FontSelect
                      label="Portada principal"
                      value={store.heroFont}
                      change={(v) => update("heroFont", v)}
                    />
                    <FontSelect
                      label="Nombre del modelo"
                      value={store.productFont}
                      change={(v) => update("productFont", v)}
                    />
                    <FontSelect
                      label="Precios"
                      value={store.priceFont}
                      change={(v) => update("priceFont", v)}
                    />
                    <FontSelect
                      label="Botones"
                      value={store.buttonFont}
                      change={(v) => update("buttonFont", v)}
                    />
                    <FontSelect
                      label="Títulos secundarios"
                      value={store.headingFont}
                      change={(v) => update("headingFont", v)}
                    />
                  </div>
                </div>
                <div className="design-section">
                  <b>Colores generales</b>
                  <div className="custom-color-grid">
                    <ColorField
                      label="Fondo general"
                      value={store.backgroundColor}
                      change={(v) => update("backgroundColor", v)}
                    />
                    <ColorField
                      label="Texto"
                      value={store.textColor}
                      change={(v) => update("textColor", v)}
                    />
                    <ColorField
                      label="Detalles y bordes"
                      value={store.accent}
                      change={(v) => update("accent", v)}
                    />
                    <ColorField
                      label="Botón WhatsApp"
                      value={store.buttonColor}
                      change={(v) => update("buttonColor", v)}
                    />
                    <ColorField
                      label="Botón Ver colores"
                      value={store.secondaryColor}
                      change={(v) => update("secondaryColor", v)}
                    />
                    <ColorField
                      label="Botón Ver catálogo"
                      value={store.heroButtonColor}
                      change={(v) => update("heroButtonColor", v)}
                    />
                  </div>
                </div>
                <div className="design-section">
                  <label>
                    Intensidad de la imagen general{" "}
                    <output>{Math.round(store.overlayStrength * 100)}%</output>
                    <input
                      className="range-control"
                      type="range"
                      min="0"
                      max="0.92"
                      step="0.02"
                      value={store.overlayStrength}
                      onChange={(e) =>
                        update("overlayStrength", Number(e.target.value))
                      }
                    />
                  </label>
                </div>
              </div>
            </section>
            <button
              className="admin-primary save-design-v2"
              disabled={uploading}
            >
              Guardar diseño completo
            </button>
          </form>
        )}

        {section === "flyers" && (
          <FlyerStudio products={products} store={store} />
        )}

        {section === "whatsapp" && (
          <form
            className="admin-card whatsapp-settings social-settings"
            onSubmit={saveSettings}
          >
            <div>
              <small>REDES</small>
              <h2>WhatsApp, Instagram, Facebook y más</h2>
              <p>
                Coloca aquí tus enlaces. Los botones con los logos oficiales
                aparecerán en la portada.
              </p>
            </div>
            <div className="social-fields">
              <label>
                <span className="social-field-title">
                  <InstagramIcon /> Instagram
                </span>
                <input
                  value={store.instagram}
                  onChange={(e) => update("instagram", e.target.value)}
                  placeholder="https://instagram.com/tu_marca"
                />
                <small>Pega el enlace completo o escribe @tu_marca.</small>
              </label>
              <label>
                <span className="social-field-title">
                  <FacebookIcon /> Facebook
                </span>
                <input
                  value={store.facebook}
                  onChange={(e) => update("facebook", e.target.value)}
                  placeholder="https://facebook.com/tu_marca"
                />
                <small>Pega el enlace completo o el nombre de tu página.</small>
              </label>
              <label>
                <span className="social-field-title location-social-title">
                  <LocationIcon /> Ubicación
                </span>
                <input
                  type="url"
                  value={store.locationUrl}
                  onChange={(e) => update("locationUrl", e.target.value)}
                  placeholder="https://maps.google.com/..."
                />
                <small>Opcional. Si está vacío, el botón no aparece.</small>
              </label>
              <label>
                <span className="social-field-title tiktok-social-title">
                  <TikTokIcon /> TikTok
                </span>
                <input
                  type="url"
                  value={store.tiktokUrl}
                  onChange={(e) => update("tiktokUrl", e.target.value)}
                  placeholder="https://www.tiktok.com/@tu_marca"
                />
                <small>Opcional. Si está vacío, el botón no aparece.</small>
              </label>
            </div>
            <label>
              Número de WhatsApp
              <input
                inputMode="tel"
                value={store.whatsapp}
                onChange={(e) =>
                  update("whatsapp", e.target.value.replace(/\D/g, ""))
                }
                placeholder="51999999999"
              />
              <small>
                Incluye el código del país. Para Perú empieza con 51.
              </small>
            </label>
            <label>
              Mensaje para el cliente
              <textarea
                rows={7}
                value={store.whatsappMessage}
                onChange={(e) => update("whatsappMessage", e.target.value)}
                placeholder="Hola, quiero pedir {producto}."
              />
              <small>
                Puedes usar: {"{producto}"}, {"{talla}"}, {"{opciones}"}, {"{precio}"} y{" "}
                {"{catalogo}"}.
              </small>
            </label>
            <section className="whatsapp-link-card">
              <div>
                <label>
                  Link del catálogo
                  <input readOnly value={catalogUrl} />
                </label>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(catalogUrl)}
                >
                  Copiar enlace
                </button>
              </div>
              <figure>
                <img src={qrUrl} alt="Código QR del catálogo" />
                <figcaption>QR del catálogo</figcaption>
                <div className="qr-download-actions">
                  <button type="button" onClick={() => void downloadQr(false)}>
                    Descargar solo QR
                  </button>
                  <button type="button" onClick={() => void downloadQr(true)}>
                    Descargar con diseño
                  </button>
                </div>
              </figure>
            </section>
            <button className="admin-primary" disabled={uploading}>
              Guardar redes
            </button>
          </form>
        )}
      </section>
      {editing && (
        <ProductEditor
          p={editing}
          template={template}
          sizesEnabled={productDisplay.sizesEnabled}
          categories={typeItems
            .filter((item) => item.key !== "TODOS")
            .map((item) => ({ key: item.key, label: item.label }))}
          audienceEnabled={audienceTabs.enabled}
          close={() => setEditing(null)}
          save={saveProduct}
        />
      )}
    </main>
  );
}

function UploadButton({
  label,
  hint,
  accept,
  disabled,
  change,
}: {
  label: string;
  hint: string;
  accept: string;
  disabled: boolean;
  change: (file?: File) => void;
}) {
  return (
    <label className={`upload-action${disabled ? " disabled" : ""}`}>
      <b>{disabled ? "Subiendo…" : label}</b>
      <small>{hint}</small>
      <input
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={(e) => change(e.target.files?.[0])}
      />
    </label>
  );
}

function ColorField({
  label,
  value,
  change,
  hideValue = false,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
  hideValue?: boolean;
}) {
  return (
    <label className="color-field">
      <span>{label}</span>
      <div>
        <input
          type="color"
          value={value}
          onChange={(e) => change(e.target.value)}
        />
        {!hideValue && <input
          value={value}
          onChange={(e) => change(e.target.value)}
          maxLength={7}
        />}
      </div>
    </label>
  );
}
const editableFonts = [
  ...editableEditorialFonts,
  ["var(--font-inter)", "Inter"],
  ["var(--font-outfit)", "Outfit moderna"],
  ["var(--font-space)", "Space Grotesk"],
  ["var(--font-playfair)", "Playfair editorial"],
  ["var(--font-cormorant)", "Cormorant elegante"],
  ["var(--font-bebas)", "Bebas condensada"],
  ["var(--font-oswald)", "Oswald urbana"],
  ["var(--font-abril)", "Abril editorial"],
  ["var(--font-cinzel)", "Cinzel de lujo"],
  ["var(--font-lobster)", "Lobster manuscrita"],
  ["var(--font-pacifico)", "Pacifico firma"],
  ["Arial", "Arial limpia"],
  ["Georgia", "Georgia clásica"],
] as const;
function CoverTextBackdropToggle({ checked, change }: { checked: boolean; change: (checked: boolean) => void }) {
  return (
    <div className="home-section-toggles">
      <label>
        <span>Fondo detrás del texto de portada</span>
        <input type="checkbox" checked={checked} onChange={(event) => change(event.target.checked)} />
      </label>
    </div>
  );
}

function FontSelect({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {editableFonts.map(([font, name]) => (
          <option value={font} key={font}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
function ButtonStyleSelect({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        <option value="ropa">Ropa brillante (como el demo)</option>
        <option value="splash">Splash 3D animado</option>
        <option value="glow">Neón brillante</option>
        <option value="silver">Plateado 3D</option>
        <option value="dark">Oscuro relieve</option>
        <option value="flash">Destello lateral</option>
        <option value="gradient">Degradado luminoso</option>
      </select>
    </label>
  );
}

type FlyerTemplate = "street-pack" | "sky" | "neon" | "editorial" | "premium";
const flyerTemplates: {
  id: FlyerTemplate;
  name: string;
  description: string;
}[] = [
  {
    id: "street-pack",
    name: "Pack streetwear",
    description: "Varios modelos, precio grande y beneficios.",
  },
  {
    id: "sky",
    name: "Cielo urbano",
    description: "Composición juvenil con dos vistas y fondo atmosférico.",
  },
  {
    id: "neon",
    name: "Neón oscuro",
    description: "Una prenda protagonista con impacto para anuncios.",
  },
  {
    id: "editorial",
    name: "Editorial beige",
    description: "Dos vistas limpias con estilo premium.",
  },
  {
    id: "premium",
    name: "Ficha premium",
    description: "Producto grande, características y llamada a comprar.",
  },
];
type FlyerBackgroundItem = {
  name: string;
  url: string;
  kind: "image" | "video";
};
type FlyerTypography =
  | "street"
  | "intentions"
  | "tee"
  | "poster"
  | "spray"
  | "scans"
  | "restore"
  | "signature"
  | "chrome";
type FlyerFrame = "none" | "polaroid" | "dark" | "glass" | "uploaded";
type FlyerLogoPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";
type FlyerOrnament = "none" | "sparkles" | "orbit" | "shooting" | "chrome";
type FlyerPriceAccent =
  | "none"
  | "sparkle-oval"
  | "arrow-oval"
  | "red-sketch"
  | "white-sketch";

const flyerBackgroundLibrary: FlyerBackgroundItem[] = [
  {
    name: "Túnel urbano",
    url: "/api/media/asset-public-3f791c46-b201-4cc5-b340-c03307f96ee4.png",
    kind: "image",
  },
  {
    name: "Tela negra",
    url: "/api/media/asset-public-f91e74fa-e38c-41ae-bfc8-9e3a7106413d.png",
    kind: "image",
  },
  {
    name: "Metal suave",
    url: "/api/media/asset-public-fc3013f2-38dc-4641-9089-63c049088edc.png",
    kind: "image",
  },
  {
    name: "Negro limpio",
    url: "/api/media/asset-public-dd365f65-dbb6-44e0-998d-8cef462a6423.png",
    kind: "image",
  },
  {
    name: "Rosa líquido",
    url: "/api/media/asset-public-a13c9f3b-92e7-4925-bf3f-de48c2017dc7.png",
    kind: "image",
  },
  {
    name: "Holográfico",
    url: "/api/media/asset-public-f705c1db-46c3-427b-b61b-1299d8f2cc4f.png",
    kind: "image",
  },
  {
    name: "Cromo negro",
    url: "/api/media/asset-public-2312352b-69b4-42f3-a6b5-988df7f0209a.png",
    kind: "image",
  },
  {
    name: "Azul pastel",
    url: "/api/media/asset-public-f588da79-d526-4e31-8436-7aca636ba7e8.webp",
    kind: "image",
  },
  {
    name: "Seda azul",
    url: "/api/media/asset-public-9b4ff5db-1553-4d22-82f8-0add4bb850c8.png",
    kind: "image",
  },
  {
    name: "Marco retro",
    url: "/api/media/asset-public-63ab38c1-683d-4901-822b-a2621eae5bc6.png",
    kind: "image",
  },
  {
    name: "VASTNESS",
    url: "/api/media/asset-public-3cfbd4e5-16b8-449d-91d3-350a991a073b.mp4",
    kind: "video",
  },
  {
    name: "SS24 Liquid Wall",
    url: "/api/media/asset-public-e3e217f0-ffd2-4b7d-b1cd-c8ebfc468ddd.mp4",
    kind: "video",
  },
  {
    name: "Chaotic Dispersion",
    url: "/api/media/asset-public-2a951eb0-a64f-4fd6-8eba-2acc6887ae09.mp4",
    kind: "video",
  },
];
const flyerTypographyPresets = [
  {
    id: "street" as FlyerTypography,
    name: "Streetwear Design",
    font: "Impact, Arial Black, sans-serif",
    css: "Impact, Arial Black, sans-serif",
    accent: "#f4f0e8",
  },
  {
    id: "intentions" as FlyerTypography,
    name: "Bad Intentions",
    font: "Impact, Arial Black, sans-serif",
    css: "Impact, Arial Black, sans-serif",
    accent: "#d3131d",
  },
  {
    id: "tee" as FlyerTypography,
    name: "Typography Tee",
    font: "Arial Black, sans-serif",
    css: "Arial Black, sans-serif",
    accent: "#d6b58d",
  },
  {
    id: "poster" as FlyerTypography,
    name: "Street Poster",
    font: "Impact, Arial Black, sans-serif",
    css: "Impact, Arial Black, sans-serif",
    accent: "#f2f0ec",
  },
  {
    id: "spray" as FlyerTypography,
    name: "Spray A",
    font: "Impact, Arial Black, sans-serif",
    css: "Impact, Arial Black, sans-serif",
    accent: "#ff321f",
  },
  {
    id: "scans" as FlyerTypography,
    name: "Spray Scans",
    font: "Arial Black, Impact, sans-serif",
    css: "Arial Black, Impact, sans-serif",
    accent: "#ffffff",
  },
  {
    id: "restore" as FlyerTypography,
    name: "Restore Distressed",
    font: "Impact, Arial Black, sans-serif",
    css: "Impact, Arial Black, sans-serif",
    accent: "#f4f4f2",
  },
  {
    id: "signature" as FlyerTypography,
    name: "Firma / Graffiti",
    font: "Brush Script MT, Segoe Script, cursive",
    css: "Brush Script MT, Segoe Script, cursive",
    accent: "#f0f0ed",
  },
  {
    id: "chrome" as FlyerTypography,
    name: "Chrome Futurista",
    font: "Arial Black, Impact, sans-serif",
    css: "Arial Black, Impact, sans-serif",
    accent: "#d9e2ee",
  },
];
const flyerColorPresets = [
  {
    name: "Negro + crema",
    solid: "#121212",
    a: "#080808",
    b: "#63584b",
    text: "#f4efe7",
    accent: "#e8d7bd",
  },
  {
    name: "Rojo urbano",
    solid: "#171010",
    a: "#090909",
    b: "#7c1119",
    text: "#ffffff",
    accent: "#e21d2b",
  },
  {
    name: "Rosa metal",
    solid: "#40162d",
    a: "#190d1a",
    b: "#e35592",
    text: "#fff7fb",
    accent: "#ff8cbb",
  },
  {
    name: "Azul nocturno",
    solid: "#07152b",
    a: "#030914",
    b: "#185a9d",
    text: "#f3f8ff",
    accent: "#54a9ff",
  },
];
function flyerPresetSample(id: FlyerTypography) {
  return id === "intentions"
    ? "intentions"
    : id === "tee"
      ? "Tee"
      : id === "spray"
        ? "SPRAY"
        : id === "scans"
          ? "SCANS"
          : id === "restore"
            ? "RESTORE"
            : id === "signature"
              ? "Final"
              : id === "chrome"
                ? "CHROME"
                : "DESIGN";
}

function FlyerStudio({
  products,
  store,
}: {
  products: Product[];
  store: Store;
}) {
  const activeProducts = products.filter((product) => product.active);
  const categories = [
    ...new Set(activeProducts.map((product) => product.category)),
  ];
  const [scope, setScope] = useState<"photo" | "model" | "category">("photo");
  const [productId, setProductId] = useState(activeProducts[0]?.id || 0);
  const [category, setCategory] = useState(categories[0] || "");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [headline, setHeadline] = useState("STREETWEAR DESIGN");
  const [kicker, setKicker] = useState("NUEVA COLECCIÓN");
  const [extraText, setExtraText] = useState("Diseñado para destacar");
  const [typography, setTypography] = useState<FlyerTypography>("street");
  const [kickerFont, setKickerFont] = useState("var(--font-space)");
  const [headlineFont, setHeadlineFont] = useState("var(--font-bebas)");
  const [extraFont, setExtraFont] = useState("var(--font-lobster)");
  const [priceTypography, setPriceTypography] =
    useState<FlyerTypography>("poster");
  const [priceScale, setPriceScale] = useState(100);
  const [priceAccent, setPriceAccent] =
    useState<FlyerPriceAccent>("sparkle-oval");
  const [showDetail, setShowDetail] = useState(true);
  const [logoPosition, setLogoPosition] =
    useState<FlyerLogoPosition>("top-right");
  const [ornament, setOrnament] = useState<FlyerOrnament>("sparkles");
  const [textScale, setTextScale] = useState(100);
  const [textX, setTextX] = useState(7);
  const [textY, setTextY] = useState(7);
  const [background, setBackground] = useState(flyerBackgroundLibrary[0].url);
  const [backgroundKind, setBackgroundKind] = useState<
    "image" | "video" | "color"
  >("image");
  const [customBackgrounds, setCustomBackgrounds] = useState<
    FlyerBackgroundItem[]
  >([]);
  const [showColors, setShowColors] = useState(false);
  const [colorMode, setColorMode] = useState<"solid" | "gradient">("gradient");
  const [solidColor, setSolidColor] = useState("#121212");
  const [colorA, setColorA] = useState("#080808");
  const [colorB, setColorB] = useState("#63584b");
  const [gradientAngle, setGradientAngle] = useState(145);
  const [textColor, setTextColor] = useState("#f4efe7");
  const [accentColor, setAccentColor] = useState("#e8d7bd");
  const [frameStyle, setFrameStyle] = useState<FlyerFrame>("none");
  const [frameImage, setFrameImage] = useState("");
  const [productLayer, setProductLayer] = useState("");
  const [showProduct, setShowProduct] = useState(true);
  const [productScale, setProductScale] = useState(100);
  const [productX, setProductX] = useState(0);
  const [productY, setProductY] = useState(0);
  const [scalePanelOpen, setScalePanelOpen] = useState(true);
  const [scalePanelPosition, setScalePanelPosition] = useState({ x: 0, y: 0 });
  const scalePanelDrag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [cutoutStatus, setCutoutStatus] = useState("");
  const [cutoutEditorOpen, setCutoutEditorOpen] = useState(false);
  const [error, setError] = useState("");
  const flyerPreviewRef = useRef<HTMLElement>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("flyer-background-library") || "[]",
      );
      if (Array.isArray(saved))
        setCustomBackgrounds(
          saved.filter((item) => item && typeof item.url === "string"),
        );
    } catch {}
  }, []);
  const product =
    activeProducts.find((item) => item.id === productId) || activeProducts[0];
  const gallery = product ? productGallery(product) : [];
  const categoryProducts = activeProducts.filter(
    (item) => item.category === category,
  );
  const catalogImages =
    scope === "category"
      ? categoryProducts.slice(0, 4).map((item) => item.image)
      : scope === "model"
        ? gallery.slice(0, 4).map((item) => item.image)
        : gallery[photoIndex]?.image
          ? [gallery[photoIndex].image]
          : [];
  const productImage = showProduct
    ? productLayer || catalogImages[0] || ""
    : "";
  const subject =
    scope === "category"
      ? clothingCategoryLabel(category)
      : product?.name || "Tu colección";
  const typePreset = flyerTypographyPresets.find(
    (item) => item.id === typography,
  )!;
  const pricePreset = flyerTypographyPresets.find(
    (item) => item.id === priceTypography,
  )!;
  const cssBackground =
    colorMode === "solid"
      ? solidColor
      : `linear-gradient(${gradientAngle}deg,${colorA},${colorB})`;
  const allBackgrounds = [...flyerBackgroundLibrary, ...customBackgrounds];
  const renderData = {
    headline,
    kicker,
    extraText,
    kickerFont,
    headlineFont,
    extraFont,
    subject,
    price: product?.price || 0,
    description: product?.description || "",
    store,
    typography,
    font: typePreset.font,
    priceTypography,
    priceFont: pricePreset.font,
    priceScale,
    priceAccent,
    showDetail,
    logoPosition,
    ornament,
    textScale,
    textX,
    textY,
    textColor,
    accentColor,
    frameStyle,
    backgroundKind,
    colorMode,
    solidColor,
    colorA,
    colorB,
    gradientAngle,
    background,
    productImage,
    frameImage,
    productScale,
    productX,
    productY,
  };

  async function uploadAsset(
    kind: "background" | "product" | "frame",
    file?: File,
  ) {
    if (!file) return;
    setError("");
    const form = new FormData();
    form.append("file", await optimizeImageBeforeUpload(file));
    const response = await fetch("/api/upload?template=" + encodeURIComponent(new URLSearchParams(location.search).get("catalogo") || "ropa"), { method: "POST", body: form });
    if (!response.ok)
      return setError(
        kind === "background"
          ? "No se pudo subir. Usa JPG, PNG, WebP, GIF o MP4."
          : "No se pudo subir el archivo. Usa JPG, PNG o WebP.",
      );
    const result = await response.json();
    const url = String(result.url || "");
    if (!url) return setError("El archivo no devolvió una dirección válida.");
    if (kind === "product") {
      setProductLayer(url);
      setShowProduct(true);
      return;
    }
    if (kind === "frame") {
      setFrameImage(url);
      setFrameStyle("uploaded");
      return;
    }
    const item = {
      name: file.name.replace(/\.[^.]+$/, ""),
      url,
      kind: file.type === "video/mp4" ? ("video" as const) : ("image" as const),
    };
    const next = [
      item,
      ...customBackgrounds.filter((saved) => saved.url !== url),
    ].slice(0, 18);
    setCustomBackgrounds(next);
    localStorage.setItem("flyer-background-library", JSON.stringify(next));
    setBackground(url);
    setBackgroundKind(item.kind);
  }
  function chooseBackground(item: FlyerBackgroundItem) {
    setBackground(item.url);
    setBackgroundKind(item.kind);
    setShowColors(false);
  }
  function removeCustomBackground(url: string) {
    const next = customBackgrounds.filter((item) => item.url !== url);
    setCustomBackgrounds(next);
    localStorage.setItem("flyer-background-library", JSON.stringify(next));
    if (background === url) {
      const fallback = flyerBackgroundLibrary[0];
      setBackground(fallback.url);
      setBackgroundKind(fallback.kind);
    }
  }
  function chooseProductAsFlyerBackground(product: Product) {
    const media = productGallery(product)[0]?.image || product.image;
    if (!media) return;
    setBackground(media);
    setBackgroundKind(isVideoMedia(media) ? "video" : "image");
    setShowColors(false);
  }
  function applyColorPreset(preset: (typeof flyerColorPresets)[number]) {
    setSolidColor(preset.solid);
    setColorA(preset.a);
    setColorB(preset.b);
    setTextColor(preset.text);
    setAccentColor(preset.accent);
    setBackgroundKind("color");
  }
  async function generateProductPng() {
    if (!catalogImages[0])
      return setError("Primero elige una foto del artículo.");
    setAiGenerating(true);
    setError("");
    setCutoutStatus("Quitando el fondo sin modificar el producto…");
    try {
      const image = await flyerOriginalFile(catalogImages[0]);
      const form = new FormData();
      form.append("image_file", image, image.name);
      const response = await fetch("/api/remove-background", {
        method: "POST",
        body: form,
      });
      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(result.error || "cutout_failed");
      }
      const png = await blobAsDataUrl(await response.blob());
      setProductLayer(png);
      setShowProduct(true);
      setCutoutStatus("Producto recortado sin alterar la foto");
    } catch (cause) {
      const code = cause instanceof Error ? cause.message : "";
      setError(
        code === "photoroom_not_configured"
          ? "El recorte profesional necesita activar la clave de PhotoRoom. Mientras tanto puedes usar “Retocar manualmente”."
          : code === "photoroom_limit_reached"
            ? "Se agotó el saldo de recortes. Recarga PhotoRoom o usa “Retocar manualmente”."
            : "No se pudo quitar el fondo automáticamente. Usa “Retocar manualmente” para terminarlo sin alterar la foto.",
      );
      setCutoutStatus("");
      setCutoutEditorOpen(true);
    } finally {
      setAiGenerating(false);
    }
  }
  async function generateSafePersonPng() {
    if (!catalogImages[0]) return setError("Primero elige una foto del artículo.");
    setAiGenerating(true);
    setError("");
    try {
      const png = await removePersonBackgroundLocally(
        catalogImages[0],
        setCutoutStatus,
      );
      setProductLayer(png);
      setShowProduct(true);
      setCutoutStatus("PNG seguro listo");
    } catch {
      setError("No se detectó correctamente la persona. Puedes conservar la foto completa o subir un PNG.");
      setCutoutStatus("");
    } finally {
      setAiGenerating(false);
    }
  }
  async function exportJpg() {
    setDownloading(true);
    setError("");
    try {
      const preview = flyerPreviewRef.current;
      if (!preview) throw new Error("preview");
      // Export the same rendered stage the user sees so fonts, positions,
      // frames, overlays and responsive adjustments cannot drift apart.
      const canvas = await captureFlyerPreview(preview);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.95),
      );
      if (!blob) throw new Error("export");
      downloadFlyerBlob(blob, `flyer-${flyerFileName(subject)}.jpg`);
    } catch {
      setError("No se pudo exportar el JPG. Prueba con otro archivo de fondo.");
    } finally {
      setDownloading(false);
    }
  }
  async function exportMp4() {
    setDownloading(true);
    setError("");
    try {
      const preview = flyerPreviewRef.current;
      if (!preview) throw new Error("preview");
      const capturedPreview = await captureFlyerPreview(preview);
      await exportLayeredFlyerMp4(
        renderData,
        `flyer-${flyerFileName(subject)}.mp4`,
        capturedPreview,
      );
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message === "video_unsupported"
          ? "Para exportar MP4 usa Chrome o Edge actualizado."
          : "No se pudo exportar el MP4. Prueba con un fondo más liviano.",
      );
    } finally {
      setDownloading(false);
    }
  }
  if (!activeProducts.length)
    return (
      <div className="admin-card">
        <b>Agrega productos visibles para crear flyers.</b>
      </div>
    );
  return (
    <div className="flyer-composer">
      <section className="admin-card flyer-layer-controls">
        <div className="flyer-studio-heading">
          <small>CREADOR DE FLYERS POR CAPAS</small>
          <h2>Fondo + artículo PNG + texto</h2>
          <p>
            El recorte conserva la fotografía original como PNG. El diseño
            completo lo controlas tú.
          </p>
        </div>
        <section className="flyer-control-block flyer-background-block">
          <header>
            <b>1. Fondo del flyer</b>
            <span>Elige uno, usa los ya subidos o carga JPG/MP4.</span>
          </header>
          <div className="flyer-upload-row">
            <label className="upload-action">
              <b>Subir fondo</b>
              <small>JPG, PNG, GIF o MP4</small>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,video/mp4"
                onChange={(e) => uploadAsset("background", e.target.files?.[0])}
              />
            </label>
            <button
              type="button"
              className={showColors ? "active colors-toggle" : "colors-toggle"}
              onClick={() => setShowColors((value) => !value)}
            >
              Colores
            </button>
          </div>
          <div className="flyer-background-gallery">
            {allBackgrounds.map((item, index) => {
              const custom = customBackgrounds.some((saved) => saved.url === item.url);
              return (
                <div className="flyer-background-entry" key={`${item.url}-${index}`}>
                  <button
                    type="button"
                    className={`flyer-background-choice${
                      backgroundKind !== "color" && background === item.url
                        ? " active"
                        : ""
                    }`}
                    onClick={() => chooseBackground(item)}
                  >
                    <span>
                      {item.kind === "video" ? (
                        <video src={item.url} muted loop playsInline />
                      ) : (
                        <img src={item.url} alt="" loading="lazy" decoding="async" />
                      )}
                    </span>
                    <b>{item.name}</b>
                    <small>{item.kind === "video" ? "MP4" : "Fondo"}</small>
                  </button>
                  {custom && (
                    <button
                      type="button"
                      className="flyer-remove-background"
                      aria-label={`Eliminar ${item.name}`}
                      onClick={() => removeCustomBackground(item.url)}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flyer-product-background-heading">
            <b>Usar un producto como fondo</b>
            <span>Escoge una foto ya cargada en tu catálogo.</span>
          </div>
          <div className="flyer-product-background-gallery">
            {activeProducts.map((item) => {
              const media = productGallery(item)[0]?.image || item.image;
              if (!media) return null;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={
                    backgroundKind !== "color" && background === media
                      ? "active"
                      : ""
                  }
                  onClick={() => chooseProductAsFlyerBackground(item)}
                >
                  <ProductMedia src={media} alt={item.name} loading="lazy" decoding="async" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
          {showColors && (
            <div className="flyer-color-drawer">
              <div className="flyer-color-presets">
                {flyerColorPresets.map((preset) => (
                  <button
                    type="button"
                    key={preset.name}
                    onClick={() => applyColorPreset(preset)}
                  >
                    <i
                      style={{
                        background: `linear-gradient(135deg,${preset.a},${preset.b})`,
                      }}
                    ></i>
                    <b>{preset.name}</b>
                  </button>
                ))}
              </div>
              <div className="flyer-color-mode">
                <button
                  type="button"
                  className={colorMode === "solid" ? "active" : ""}
                  onClick={() => {
                    setColorMode("solid");
                    setBackgroundKind("color");
                  }}
                >
                  Color sólido
                </button>
                <button
                  type="button"
                  className={colorMode === "gradient" ? "active" : ""}
                  onClick={() => {
                    setColorMode("gradient");
                    setBackgroundKind("color");
                  }}
                >
                  Degradado
                </button>
              </div>
              {colorMode === "solid" ? (
                <ColorField
                  label="Color de fondo"
                  value={solidColor}
                  change={(value) => {
                    setSolidColor(value);
                    setBackgroundKind("color");
                  }}
                />
              ) : (
                <div className="flyer-gradient-fields">
                  <ColorField
                    label="Color inicial"
                    value={colorA}
                    change={(value) => {
                      setColorA(value);
                      setBackgroundKind("color");
                    }}
                  />
                  <ColorField
                    label="Color final"
                    value={colorB}
                    change={(value) => {
                      setColorB(value);
                      setBackgroundKind("color");
                    }}
                  />
                  <label>
                    Ángulo <output>{gradientAngle}°</output>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={gradientAngle}
                      onChange={(e) => {
                        setGradientAngle(Number(e.target.value));
                        setBackgroundKind("color");
                      }}
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </section>
        <section className="flyer-control-block flyer-product-block">
          <header>
            <b>2. Artículo</b>
            <span>
              Usa una foto del catálogo, sube tu PNG o quita el fondo sin
              recrear el producto.
            </span>
          </header>
          <div className="flyer-product-visibility" role="group" aria-label="Mostrar artículo">
            <button
              type="button"
              className={showProduct ? "active" : ""}
              onClick={() => setShowProduct(true)}
            >
              Mostrar artículo
            </button>
            <button
              type="button"
              className={!showProduct ? "active" : ""}
              onClick={() => setShowProduct(false)}
            >
              Quitar artículo y usar solo el fondo
            </button>
          </div>
          {scope !== "category" && (
            <label>
              Modelo
              <select
                value={product?.id || 0}
                onChange={(e) => {
                  setProductId(Number(e.target.value));
                  setPhotoIndex(0);
                  setProductLayer("");
                }}
              >
                {activeProducts.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {scope === "photo" && (
            <label>
              Foto
              <select
                value={photoIndex}
                onChange={(e) => {
                  setPhotoIndex(Number(e.target.value));
                  setProductLayer("");
                }}
              >
                {gallery.map((_, index) => (
                  <option value={index} key={index}>
                    Foto {index + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
          {scope === "category" && (
            <label>
              Tipo
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setProductLayer("");
                }}
              >
                {categories.map((item) => (
                  <option value={item} key={item}>
                    {clothingCategoryLabel(item)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="flyer-upload-row">
            <label className="upload-action">
              <b>Subir artículo</b>
              <small>PNG recomendado</small>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => uploadAsset("product", e.target.files?.[0])}
              />
            </label>
            {productLayer && (
              <button
                type="button"
                className="clear-collection-image"
                onClick={() => setProductLayer("")}
              >
                Volver a foto del catálogo
              </button>
            )}
          </div>
          <div className="flyer-ai-cutout local-cutout">
            <button
              type="button"
              disabled={aiGenerating || downloading}
              onClick={generateProductPng}
            >
              {aiGenerating
                ? cutoutStatus || "Quitando fondo…"
                : "Quitar fondo automáticamente"}
            </button>
            <small>
              Recorta la fotografía original y crea un PNG transparente. No
              vuelve a dibujar la prenda ni modifica sus estampados.
            </small>
            <div className="cutout-alternatives">
              <button
                type="button"
                disabled={aiGenerating || downloading || !catalogImages[0]}
                onClick={() => setCutoutEditorOpen(true)}
              >
                Retocar manualmente
              </button>
              <button
                type="button"
                disabled={aiGenerating || downloading}
                onClick={generateSafePersonPng}
              >
                Recorte seguro: persona + prenda
              </button>
              <button
                type="button"
                disabled={aiGenerating || downloading}
                onClick={() => {
                  setProductLayer(catalogImages[0] || "");
                  setShowProduct(true);
                  setCutoutStatus("Foto completa conservada");
                  setError("");
                }}
              >
                Usar foto completa
              </button>
            </div>
            <small>
              En el retoque manual puedes borrar, recuperar, deshacer y ajustar
              el tamaño del pincel antes de aplicar el PNG.
            </small>
          </div>
        </section>
        <section className="flyer-control-block flyer-text-block">
          <header>
            <b>4. Textos y tipografías</b>
            <span>Combina una fuente distinta para cada texto del flyer.</span>
          </header>
          <div className="flyer-type-presets">
            {flyerTypographyPresets.map((preset) => (
              <button
                type="button"
                className={`${preset.id} ${typography === preset.id ? "active" : ""}`}
                onClick={() => {
                  setTypography(preset.id);
                  setAccentColor(preset.accent);
                }}
                key={preset.id}
              >
                <strong>STREET</strong>
                <em>{flyerPresetSample(preset.id)}</em>
                <small>{preset.name}</small>
              </button>
            ))}
          </div>
          <div className="flyer-text-fields">
            <label>
              Texto pequeño
              <input
                value={kicker}
                onChange={(e) => setKicker(e.target.value)}
                maxLength={34}
              />
            </label>
            <label>
              Texto principal
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                maxLength={42}
              />
            </label>
            <label>
              Texto adicional
              <input
                value={extraText}
                onChange={(e) => setExtraText(e.target.value)}
                maxLength={58}
              />
            </label>
          </div>
          <div className="flyer-font-combinations">
            <FontSelect
              label="Fuente del texto pequeño"
              value={kickerFont}
              change={setKickerFont}
            />
            <FontSelect
              label="Fuente del texto principal"
              value={headlineFont}
              change={setHeadlineFont}
            />
            <FontSelect
              label="Fuente del texto adicional"
              value={extraFont}
              change={setExtraFont}
            />
          </div>
          <div className="flyer-typography-colors">
            <ColorField
              label="Color de la tipografía"
              value={textColor}
              change={setTextColor}
            />
            <ColorField
              label="Color del texto destacado"
              value={accentColor}
              change={setAccentColor}
            />
          </div>
          <div className="flyer-slider-grid">
            <label>
              Tamaño del texto <output>{textScale}%</output>
              <input
                type="range"
                min="65"
                max="155"
                value={textScale}
                onChange={(e) => setTextScale(Number(e.target.value))}
              />
            </label>
            <label>
              Mover horizontal <output>{textX}%</output>
              <input
                type="range"
                min="2"
                max="45"
                value={textX}
                onChange={(e) => setTextX(Number(e.target.value))}
              />
            </label>
            <label>
              Mover vertical <output>{textY}%</output>
              <input
                type="range"
                min="2"
                max="35"
                value={textY}
                onChange={(e) => setTextY(Number(e.target.value))}
              />
            </label>
          </div>
        </section>
        <section className="flyer-control-block flyer-finish-block">
          <header>
            <b>5. Precio, logo y detalles</b>
            <span>Mueve el logo entre las cuatro esquinas del flyer.</span>
          </header>
          <div className="flyer-price-controls">
            <label>
              Tipografía del precio
              <select
                value={priceTypography}
                onChange={(e) =>
                  setPriceTypography(e.target.value as FlyerTypography)
                }
              >
                {flyerTypographyPresets.map((preset) => (
                  <option value={preset.id} key={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tamaño del precio <output>{priceScale}%</output>
              <input
                type="range"
                min="70"
                max="175"
                value={priceScale}
                onChange={(e) => setPriceScale(Number(e.target.value))}
              />
            </label>
            <label>
              Marco detrás del precio
              <select
                value={priceAccent}
                onChange={(e) =>
                  setPriceAccent(e.target.value as FlyerPriceAccent)
                }
              >
                <option value="none">Sin marco</option>
                <option value="sparkle-oval">Óvalo con destellos</option>
                <option value="arrow-oval">Óvalo con flechas</option>
                <option value="red-sketch">Círculo rojo dibujado</option>
                <option value="white-sketch">Círculo blanco dibujado</option>
              </select>
            </label>
          </div>
          <div className="flyer-detail-controls">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={showDetail}
                onChange={(e) => setShowDetail(e.target.checked)}
              />
              <span>Mostrar logo de la marca</span>
            </label>
            <label>
              Posición del logo
              <select
                value={logoPosition}
                onChange={(e) =>
                  setLogoPosition(e.target.value as FlyerLogoPosition)
                }
              >
                <option value="top-left">Arriba izquierda</option>
                <option value="top-right">Arriba derecha</option>
                <option value="bottom-left">Abajo izquierda</option>
                <option value="bottom-right">Abajo derecha</option>
              </select>
            </label>
            <label>
              Detalles cromados
              <select
                value={ornament}
                onChange={(e) => setOrnament(e.target.value as FlyerOrnament)}
              >
                <option value="none">Sin detalles</option>
                <option value="sparkles">Destellos</option>
                <option value="orbit">Órbita</option>
                <option value="shooting">Estrella fugaz</option>
                <option value="chrome">Composición chrome</option>
              </select>
            </label>
          </div>
        </section>
        <div className="flyer-export-actions flyer-export-block">
          <button
            type="button"
            disabled={downloading || aiGenerating}
            onClick={exportJpg}
          >
            {downloading ? "Preparando…" : "Exportar JPG"}
            <small>1080 × 1920 · Estados</small>
          </button>
          <button
            type="button"
            disabled={downloading || aiGenerating}
            onClick={exportMp4}
          >
            {downloading ? "Procesando…" : "Exportar MP4"}
            <small>720 × 1280 · Estados · 5 segundos</small>
          </button>
        </div>
        {error && <p className="upload-error">{error}</p>}
      </section>
      <section
        ref={flyerPreviewRef}
        className={`flyer-layer-preview flyer-preview-stage typography-${typography} frame-${frameStyle}`}
        style={
          {
            "--flyer-text": textColor,
            "--flyer-accent": accentColor,
          "--flyer-font": typePreset.css,
          "--flyer-color-bg": cssBackground,
          "--product-scale": productScale / 100,
          "--product-x": `${productX}%`,
          "--product-y": `${productY}%`,
          } as React.CSSProperties
        }
      >
        <div
          className={`flyer-product-scale ${scalePanelOpen ? "open" : "collapsed"}`}
          style={{
            transform: `translate(${scalePanelPosition.x}px, ${scalePanelPosition.y}px)`,
          }}
        >
          <div
            className="flyer-panel-drag-handle"
            onPointerDown={(event) => {
              const panel = event.currentTarget.parentElement;
              const preview = panel?.parentElement;
              if (!panel || !preview) return;
              const panelRect = panel.getBoundingClientRect();
              const previewRect = preview.getBoundingClientRect();
              event.currentTarget.setPointerCapture(event.pointerId);
              scalePanelDrag.current = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                originX: scalePanelPosition.x,
                originY: scalePanelPosition.y,
                minX: scalePanelPosition.x + previewRect.left - panelRect.left,
                maxX: scalePanelPosition.x + previewRect.right - panelRect.right,
                minY: scalePanelPosition.y + previewRect.top - panelRect.top,
                maxY: scalePanelPosition.y + previewRect.bottom - panelRect.bottom,
              };
            }}
            onPointerMove={(event) => {
              const drag = scalePanelDrag.current;
              if (!drag || drag.pointerId !== event.pointerId) return;
              setScalePanelPosition({
                x: Math.max(
                  drag.minX,
                  Math.min(drag.maxX, drag.originX + event.clientX - drag.startX),
                ),
                y: Math.max(
                  drag.minY,
                  Math.min(drag.maxY, drag.originY + event.clientY - drag.startY),
                ),
              });
            }}
            onPointerUp={(event) => {
              if (scalePanelDrag.current?.pointerId === event.pointerId) {
                scalePanelDrag.current = null;
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
            }}
            onPointerCancel={() => {
              scalePanelDrag.current = null;
            }}
            onDoubleClick={() => setScalePanelPosition({ x: 0, y: 0 })}
            title="Arrastra para mover. Doble clic para regresar."
          >
            ↕ Mover panel
          </div>
          <button className="flyer-scale-toggle" type="button" onClick={() => setScalePanelOpen((open) => !open)} aria-expanded={scalePanelOpen}>
            <span>Tamaño y posición</span><b>{scalePanelOpen ? "−" : "+"}</b>
          </button>
          {scalePanelOpen && <>
          <label>Tamaño de foto <output>{productScale}%</output></label>
          <input
            type="range"
            min="45"
            max="145"
            value={productScale}
            onChange={(e) => setProductScale(Number(e.target.value))}
          />
          <small>Completa y sin recortes</small>
          <span>Centrar horizontal <output>{productX}</output></span>
          <input type="range" min="-35" max="35" value={productX} onChange={e=>setProductX(Number(e.target.value))}/>
          <span>Centrar vertical <output>{productY}</output></span>
          <input type="range" min="-35" max="35" value={productY} onChange={e=>setProductY(Number(e.target.value))}/>
          <button type="button" onClick={()=>{setProductX(0);setProductY(0)}}>Centrar</button>
          </>}
        </div>
        {backgroundKind === "video" ? (
          <video
            className="flyer-background-media"
            src={background}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : backgroundKind === "image" ? (
          <img
            className="flyer-background-media"
            src={background}
            alt="Fondo seleccionado"
          />
        ) : (
          <span className="flyer-color-background"></span>
        )}
        <span className="flyer-preview-shade"></span>
        {showDetail &&
          (store.logoUrl ? (
            <img
              className={`flyer-brand-logo logo-${logoPosition}`}
              {...imeramLogoProps(store)} src={store.logoUrl}
              alt={`Logo de ${store.name}`}
            />
          ) : (
            <span
              className={`flyer-brand-logo flyer-brand-name logo-${logoPosition}`}
            >
              {store.name}
            </span>
          ))}
        <div
          className={`flyer-ornaments ornament-${ornament}`}
          aria-hidden="true"
        >
          <i>✦</i>
          <i>✧</i>
          <i>✦</i>
        </div>
        <div
          className="flyer-preview-copy"
          style={{
            left: `${textX}%`,
            top: `${textY}%`,
            fontSize: `${textScale}%`,
          }}
        >
          <small style={{ fontFamily: kickerFont }}>{kicker}</small>
          <h2 style={{ fontFamily: headlineFont }}>{headline}</h2>
          <em style={{ fontFamily: extraFont }}>{extraText}</em>
        </div>
        {(productImage || aiGenerating) && (
          <div className="flyer-product-layer">
            {productImage && <img src={productImage} alt={subject} />}
            {aiGenerating && <span>QUITANDO FONDO DEL PRODUCTO…</span>}
          </div>
        )}
        {frameStyle === "uploaded" && frameImage && (
          <img
            className="flyer-uploaded-frame"
            src={frameImage}
            alt="Marco subido"
          />
        )}
        <div
          className={`flyer-price-only price-${priceTypography} price-accent-${priceAccent}`}
          style={
            {
              "--price-size": `${(42 * priceScale) / 100}px`,
              "--price-font": pricePreset.css,
            } as React.CSSProperties
          }
        >
          <span className="flyer-price-accent" aria-hidden="true">
            <i>✦</i>
            <i>✦</i>
            <b>↓</b>
            <b>↓</b>
            <b>↓</b>
          </span>
          <small>PRECIO</small>
          <strong>S/ {product?.price || ""}</strong>
        </div>
      </section>
      {cutoutEditorOpen && catalogImages[0] && (
        <CutoutRetouchDialog
          source={productLayer || catalogImages[0]}
          originalSource={catalogImages[0]}
          close={() => setCutoutEditorOpen(false)}
          apply={(png) => {
            setProductLayer(png);
            setShowProduct(true);
            setCutoutStatus("Retoque aplicado");
            setError("");
            setCutoutEditorOpen(false);
          }}
        />
      )}
    </div>
  );
}
type ProductDisplaySettings = { sizesEnabled: boolean; galleryButtonLabel: string };
function productDisplaySettings(value: string): ProductDisplaySettings {
  const item = parseCategorySettings(value).find((entry) => entry.key === "__PRODUCT_DISPLAY__");
  try {
    const saved = JSON.parse(item?.image || "{}");
    const savedLabel = String(saved.galleryButtonLabel || "").trim().slice(0, 32);
    const galleryButtonLabel = !savedLabel || /^(ver colores|ver colores y videos)$/i.test(savedLabel) ? "Ver más" : savedLabel;
    return {
      sizesEnabled: saved.sizesEnabled !== false,
      galleryButtonLabel,
    };
  } catch {
    return { sizesEnabled: true, galleryButtonLabel: "Ver más" };
  }
}
function setProductDisplaySettings(value: string, settings: ProductDisplaySettings) {
  let items: CatalogType[] = [];
  try { const parsed = JSON.parse(value || "[]"); if (Array.isArray(parsed)) items = parsed; } catch {}
  return JSON.stringify([
    ...items.filter((item) => item?.key !== "__PRODUCT_DISPLAY__"),
    { key: "__PRODUCT_DISPLAY__", label: "", image: JSON.stringify(settings), color: "" },
  ]);
}

function CutoutRetouchDialog({
  source,
  originalSource,
  close,
  apply,
}: {
  source: string;
  originalSource: string;
  close: () => void;
  apply: (png: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const initialImageRef = useRef<ImageData | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [tool, setTool] = useState<"erase" | "restore">("erase");
  const [brushSize, setBrushSize] = useState(48);
  const [loading, setLoading] = useState(true);
  const [editorError, setEditorError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [current, original] = await Promise.all([
          flyerBitmap(source),
          flyerBitmap(originalSource),
        ]);
        if (cancelled) {
          current.close();
          original.close();
          return;
        }
        const canvas = canvasRef.current;
        if (!canvas) throw new Error("canvas");
        const limit = 1400;
        const scale = Math.min(1, limit / Math.max(current.width, current.height));
        canvas.width = Math.max(1, Math.round(current.width * scale));
        canvas.height = Math.max(1, Math.round(current.height * scale));
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("canvas");
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(current, 0, 0, canvas.width, canvas.height);
        const originalCanvas = document.createElement("canvas");
        originalCanvas.width = canvas.width;
        originalCanvas.height = canvas.height;
        originalCanvas
          .getContext("2d")
          ?.drawImage(original, 0, 0, canvas.width, canvas.height);
        originalCanvasRef.current = originalCanvas;
        initialImageRef.current = context.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        );
        historyRef.current = [];
        current.close();
        original.close();
        setLoading(false);
      } catch {
        if (!cancelled) {
          setEditorError("No se pudo abrir esta imagen para retocarla.");
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [source, originalSource]);

  function pointFor(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) * canvas.width) / bounds.width,
      y: ((event.clientY - bounds.top) * canvas.height) / bounds.height,
    };
  }

  function paintBetween(
    canvas: HTMLCanvasElement,
    from: { x: number; y: number },
    to: { x: number; y: number },
  ) {
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    const radius = Math.max(3, (brushSize * canvas.width) / 1100 / 2);
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(distance / Math.max(2, radius / 2)));
    for (let index = 0; index <= steps; index += 1) {
      const ratio = index / steps;
      const x = from.x + (to.x - from.x) * ratio;
      const y = from.y + (to.y - from.y) * ratio;
      context.save();
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.clip();
      if (tool === "erase") {
        context.globalCompositeOperation = "destination-out";
        context.fillStyle = "#000";
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      } else if (originalCanvasRef.current) {
        context.globalCompositeOperation = "source-over";
        context.drawImage(originalCanvasRef.current, 0, 0);
      }
      context.restore();
    }
  }

  function startStroke(event: React.PointerEvent<HTMLCanvasElement>) {
    if (loading) return;
    const canvas = event.currentTarget;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    historyRef.current = [
      ...historyRef.current.slice(-4),
      context.getImageData(0, 0, canvas.width, canvas.height),
    ];
    const point = pointFor(event);
    lastPointRef.current = point;
    canvas.setPointerCapture(event.pointerId);
    paintBetween(canvas, point, point);
  }

  function continueStroke(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const point = pointFor(event);
    if (lastPointRef.current)
      paintBetween(event.currentTarget, lastPointRef.current, point);
    lastPointRef.current = point;
  }

  function finishStroke(event: React.PointerEvent<HTMLCanvasElement>) {
    lastPointRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function undo() {
    const canvas = canvasRef.current;
    const previous = historyRef.current.pop();
    const context = canvas?.getContext("2d");
    if (canvas && previous && context) context.putImageData(previous, 0, 0);
  }

  function reset() {
    const canvas = canvasRef.current;
    const initial = initialImageRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && initial && context) {
      historyRef.current = [];
      context.putImageData(initial, 0, 0);
    }
  }

  return (
    <div className="cutout-editor-backdrop" role="dialog" aria-modal="true" aria-label="Retocar fondo del producto">
      <section className="cutout-editor-dialog">
        <header>
          <div>
            <small>RETOQUE DEL PRODUCTO</small>
            <h2>Borra o recupera el fondo</h2>
          </div>
          <button type="button" onClick={close} aria-label="Cerrar">×</button>
        </header>
        <div className="cutout-editor-toolbar">
          <div role="group" aria-label="Herramienta">
            <button type="button" className={tool === "erase" ? "active" : ""} onClick={() => setTool("erase")}>Borrar</button>
            <button type="button" className={tool === "restore" ? "active" : ""} onClick={() => setTool("restore")}>Recuperar</button>
          </div>
          <label>
            Pincel <output>{brushSize}</output>
            <input type="range" min="12" max="140" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} />
          </label>
          <button type="button" onClick={undo}>Deshacer</button>
          <button type="button" onClick={reset}>Restablecer</button>
        </div>
        <div className="cutout-editor-canvas-wrap">
          {loading && <span>Preparando imagen…</span>}
          <canvas
            ref={canvasRef}
            onPointerDown={startStroke}
            onPointerMove={continueStroke}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
          />
        </div>
        {editorError && <p className="upload-error">{editorError}</p>}
        <footer>
          <button type="button" onClick={close}>Cancelar</button>
          <button
            type="button"
            disabled={loading || Boolean(editorError)}
            onClick={() => {
              const canvas = canvasRef.current;
              if (canvas) apply(canvas.toDataURL("image/png"));
            }}
          >
            Aplicar PNG transparente
          </button>
        </footer>
      </section>
    </div>
  );
}

type LayeredFlyerData = {
  headline: string;
  kicker: string;
  extraText: string;
  kickerFont: string;
  headlineFont: string;
  extraFont: string;
  subject: string;
  price: number;
  description: string;
  store: Store;
  typography: FlyerTypography;
  font: string;
  priceTypography: FlyerTypography;
  priceFont: string;
  priceScale: number;
  priceAccent: FlyerPriceAccent;
  showDetail: boolean;
  logoPosition: FlyerLogoPosition;
  ornament: FlyerOrnament;
  textScale: number;
  textX: number;
  textY: number;
  textColor: string;
  accentColor: string;
  frameStyle: FlyerFrame;
  backgroundKind: "image" | "video" | "color";
  colorMode: "solid" | "gradient";
  solidColor: string;
  colorA: string;
  colorB: string;
  gradientAngle: number;
  background: string;
  productImage: string;
  frameImage: string;
  productScale: number;
  productX: number;
  productY: number;
};
type LayeredFlyerAssets = {
  backgroundImage?: ImageBitmap;
  backgroundVideo?: HTMLVideoElement;
  backgroundObjectUrl?: string;
  product?: ImageBitmap;
  frame?: ImageBitmap;
  logo?: ImageBitmap;
};

async function prepareLayeredFlyerAssets(
  data: LayeredFlyerData,
): Promise<LayeredFlyerAssets> {
  const assets: LayeredFlyerAssets = {};
  if (data.backgroundKind === "image" && data.background)
    assets.backgroundImage = await flyerBitmap(data.background);
  if (data.backgroundKind === "video" && data.background) {
    const response = await fetch(data.background);
    if (!response.ok) throw new Error("video");
    const objectUrl = URL.createObjectURL(await response.blob());
    const video = document.createElement("video");
    video.src = objectUrl;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("video"));
    });
    assets.backgroundVideo = video;
    assets.backgroundObjectUrl = objectUrl;
  }
  if (data.productImage) assets.product = await flyerBitmap(data.productImage);
  if (data.frameStyle === "uploaded" && data.frameImage)
    assets.frame = await flyerBitmap(data.frameImage);
  if (data.showDetail && data.store.logoUrl)
    assets.logo = await flyerBitmap(data.store.logoUrl);
  return assets;
}
type PersonSegmentation = { data: Uint8Array | number[]; width: number; height: number };
type PersonSegmenter = {
  segmentPerson(input: HTMLCanvasElement, options: {
    internalResolution: "medium"; segmentationThreshold: number;
    maxDetections: number; scoreThreshold: number; nmsRadius: number;
  }): Promise<PersonSegmentation>;
};
type BodyPixBrowser = {
  load(options: { architecture: "MobileNetV1"; outputStride: 16; multiplier: 0.75; quantBytes: 2 }): Promise<PersonSegmenter>;
};
let bodyPixModelPromise: Promise<PersonSegmenter> | null = null;
function loadBrowserScript(id: string, src: string) {
  const existing = document.getElementById(id) as HTMLScriptElement | null;
  if (existing?.dataset.ready === "true") return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const script = existing || document.createElement("script");
    const ready = () => { script.dataset.ready = "true"; resolve(); };
    script.addEventListener("load", ready, { once: true });
    script.addEventListener("error", () => reject(new Error("model_load")), { once: true });
    if (!existing) {
      script.id = id; script.src = src; script.crossOrigin = "anonymous";
      document.head.appendChild(script);
    }
  });
}
async function loadBodyPixModel() {
  if (bodyPixModelPromise) return bodyPixModelPromise;
  bodyPixModelPromise = (async () => {
    await loadBrowserScript("flyer-tensorflow", "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js");
    await loadBrowserScript("flyer-body-pix", "https://cdn.jsdelivr.net/npm/@tensorflow-models/body-pix@2.2.1/dist/body-pix.min.js");
    const browser = window as typeof window & { bodyPix?: BodyPixBrowser };
    if (!browser.bodyPix) throw new Error("model_load");
    return browser.bodyPix.load({ architecture: "MobileNetV1", outputStride: 16, multiplier: 0.75, quantBytes: 2 });
  })().catch((error) => { bodyPixModelPromise = null; throw error; });
  return bodyPixModelPromise;
}
async function removePersonBackgroundLocally(source: string, report: (status: string) => void) {
  const model = await loadBodyPixModel();
  report("Detectando persona y prenda…");
  const bitmap = await flyerBitmap(source), limit = 1280,
    scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) { bitmap.close(); throw new Error("canvas"); }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const segmentation = await model.segmentPerson(canvas, {
    internalResolution: "medium", segmentationThreshold: 0.62,
    maxDetections: 1, scoreThreshold: 0.25, nmsRadius: 20,
  });
  report("Creando PNG transparente…");
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height), mask = segmentation.data;
  let foreground = 0;
  for (let index = 0; index < mask.length; index++) foreground += mask[index];
  if (foreground / mask.length < 0.02) throw new Error("no_person_detected");
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    let neighbors = 0, samples = 0;
    for (let dy = -1; dy <= 1; dy++) {
      const py = y + dy; if (py < 0 || py >= canvas.height) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const px = x + dx; if (px < 0 || px >= canvas.width) continue;
        neighbors += mask[py * canvas.width + px]; samples++;
      }
    }
    frame.data[(y * canvas.width + x) * 4 + 3] = Math.round((neighbors / samples) * 255);
  }
  ctx.putImageData(frame, 0, 0);
  return canvas.toDataURL("image/png");
}
async function removeBackgroundByEdgesLocally(source: string) {
  const bitmap = await flyerBitmap(source), limit = 1400,
    scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) { bitmap.close(); throw new Error("canvas"); }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height),
    pixels = frame.data, width = canvas.width, height = canvas.height,
    total = width * height, seen = new Uint8Array(total), queue = new Int32Array(total);
  const samples: number[][] = [];
  const edgeStep = Math.max(1, Math.floor(Math.min(width, height) / 28));
  const addSample = (x: number, y: number) => {
    const o = (y * width + x) * 4;
    samples.push([pixels[o], pixels[o + 1], pixels[o + 2]]);
  };
  for (let x = 0; x < width; x += edgeStep) { addSample(x, 0); addSample(x, height - 1); }
  for (let y = 0; y < height; y += edgeStep) { addSample(0, y); addSample(width - 1, y); }
  const nearEdgeColor = (index: number) => {
    const o = index * 4, r = pixels[o], g = pixels[o + 1], b = pixels[o + 2];
    if (pixels[o + 3] < 12) return true;
    let closest = 999;
    for (const sample of samples) {
      const distance = Math.hypot(r - sample[0], g - sample[1], b - sample[2]);
      if (distance < closest) closest = distance;
    }
    const light = (r + g + b) / 3, chroma = Math.max(r, g, b) - Math.min(r, g, b);
    return closest < 52 || (light > 226 && chroma < 30);
  };
  let head = 0, tail = 0;
  const enqueue = (index: number) => {
    if (index < 0 || index >= total || seen[index] || !nearEdgeColor(index)) return;
    seen[index] = 1; queue[tail++] = index;
  };
  for (let x = 0; x < width; x++) { enqueue(x); enqueue((height - 1) * width + x); }
  for (let y = 0; y < height; y++) { enqueue(y * width); enqueue(y * width + width - 1); }
  while (head < tail) {
    const index = queue[head++], x = index % width;
    if (x > 0) enqueue(index - 1);
    if (x < width - 1) enqueue(index + 1);
    if (index >= width) enqueue(index - width);
    if (index < total - width) enqueue(index + width);
  }
  const removedRatio = tail / total;
  if (removedRatio < .015) throw new Error("background_not_found");
  if (removedRatio > .82) throw new Error("unsafe_cutout");
  for (let index = 0; index < total; index++) {
    if (seen[index]) pixels[index * 4 + 3] = 0;
    else {
      const x = index % width, y = Math.floor(index / width);
      let edgeNeighbors = 0;
      if (x > 0 && seen[index - 1]) edgeNeighbors++;
      if (x < width - 1 && seen[index + 1]) edgeNeighbors++;
      if (y > 0 && seen[index - width]) edgeNeighbors++;
      if (y < height - 1 && seen[index + width]) edgeNeighbors++;
      if (edgeNeighbors) pixels[index * 4 + 3] = 150;
    }
  }
  ctx.putImageData(frame, 0, 0);
  return canvas.toDataURL("image/png");
}
async function flyerBitmap(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("image");
  return createImageBitmap(await response.blob());
}
function cleanupLayeredFlyerAssets(assets: LayeredFlyerAssets) {
  assets.backgroundImage?.close();
  assets.product?.close();
  assets.frame?.close();
  assets.logo?.close();
  assets.backgroundVideo?.pause();
  if (assets.backgroundObjectUrl)
    URL.revokeObjectURL(assets.backgroundObjectUrl);
}
function drawLayeredFlyerFrame(
  ctx: CanvasRenderingContext2D,
  assets: LayeredFlyerAssets,
  data: LayeredFlyerData,
  width: number,
  height: number,
) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  const designHeight = 1920;
  ctx.scale(width / 1080, height / designHeight);
  if (data.backgroundKind === "color") {
    if (data.colorMode === "solid") {
      ctx.fillStyle = data.solidColor;
    } else {
      const angle = (data.gradientAngle * Math.PI) / 180,
        x = Math.cos(angle),
        y = Math.sin(angle),
        gradient = ctx.createLinearGradient(
          540 - x * 700,
          675 - y * 850,
          540 + x * 700,
          675 + y * 850,
        );
      gradient.addColorStop(0, data.colorA);
      gradient.addColorStop(1, data.colorB);
      ctx.fillStyle = gradient;
    }
    ctx.fillRect(0, 0, 1080, designHeight);
  } else {
    const source = assets.backgroundVideo || assets.backgroundImage;
    if (source) drawFlyerSourceCover(ctx, source, 0, 0, 1080, designHeight);
    else {
      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, 1080, designHeight);
    }
  }
  const shade = ctx.createLinearGradient(0, 0, 0, designHeight);
  shade.addColorStop(0, "rgba(0,0,0,.46)");
  shade.addColorStop(0.48, "rgba(0,0,0,.03)");
  shade.addColorStop(1, "rgba(0,0,0,.78)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1080, designHeight);
  if (data.showDetail) {
    ctx.save();
    ctx.globalAlpha = 0.96;
    ctx.shadowColor = "rgba(0,0,0,.65)";
    ctx.shadowBlur = 20;
    const left = data.logoPosition.endsWith("left"),
      bottom = data.logoPosition.startsWith("bottom"),
      logoY = bottom ? 1478 : 58;
    if (assets.logo)
      drawFlyerSourceContain(ctx, assets.logo, left ? 32 : 746, logoY, 302, 384);
    else {
      ctx.fillStyle = data.textColor;
      ctx.font = "900 54px Arial Black, Arial";
      ctx.textAlign = left ? "left" : "right";
      ctx.fillText(
        data.store.name.toUpperCase(),
        left ? 65 : 1015,
        bottom ? 1790 : 145,
      );
    }
    ctx.restore();
  }
  const frame = { x: 172.8, y: 460.8, w: 734.4, h: 998.4 },
    productScale = data.productScale / 100,
    productW = frame.w * productScale,
    productH = frame.h * productScale,
    productX = frame.x + (frame.w - productW) / 2 + frame.w * data.productX / 100,
    productY = frame.y + (frame.h - productH) / 2 + frame.h * data.productY / 100;
  if (assets.product) {
    drawFlyerSourceContain(
      ctx,
      assets.product,
      productX,
      productY,
      productW,
      productH,
    );
  }
  if (data.frameStyle === "polaroid") {
    ctx.strokeStyle = "#f4f0e8"; ctx.lineWidth = 3;
    roundedRect(ctx, frame.x, frame.y, frame.w, frame.h, 8); ctx.stroke();
  }
  if (data.frameStyle === "dark") {
    ctx.strokeStyle = data.accentColor; ctx.lineWidth = 3;
    roundedRect(ctx, frame.x, frame.y, frame.w, frame.h, 18); ctx.stroke();
  }
  if (data.frameStyle === "glass") {
    ctx.strokeStyle = "rgba(255,255,255,.72)"; ctx.lineWidth = 3;
    roundedRect(ctx, frame.x, frame.y, frame.w, frame.h, 22); ctx.stroke();
  }
  if (assets.frame)
    drawFlyerSourceContain(ctx, assets.frame, 0, 0, 1080, designHeight);
  drawFlyerOrnaments(ctx, data.ornament, data.accentColor, designHeight / 1350);
  const scale = data.textScale / 100,
    x = (1080 * data.textX) / 100,
    y = (designHeight * data.textY) / 100;
  ctx.textAlign = "left";
  ctx.shadowColor = "rgba(0,0,0,.7)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = data.textColor;
  ctx.font = `900 ${Math.round(24 * scale)}px ${flyerCanvasFont(data.kickerFont)}`;
  ctx.fillText(data.kicker.toUpperCase(), x, y);
  const headlineSize = flyerHeadlineSize(data.typography);
  ctx.font = `900 ${Math.round(headlineSize * scale)}px ${flyerCanvasFont(data.headlineFont)}`;
  ctx.fillStyle =
    data.typography === "intentions" || data.typography === "spray"
      ? data.accentColor
      : data.textColor;
  if (data.typography === "restore") {
    ctx.shadowBlur = 2;
    ctx.globalAlpha = 0.9;
  }
  drawFlyerText(
    ctx,
    data.headline.toUpperCase(),
    x,
    y + 95 * scale,
    900 - x,
    headlineSize * 0.82 * scale,
  );
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 8;
  ctx.fillStyle =
    data.typography === "tee" ||
    data.typography === "intentions" ||
    data.typography === "signature"
      ? data.accentColor
      : data.textColor;
  ctx.font = `italic 700 ${Math.round((data.typography === "intentions" || data.typography === "signature" ? 54 : 34) * scale)}px ${flyerCanvasFont(data.extraFont)}`;
  ctx.fillText(data.extraText, x, y + 250 * scale);
  ctx.save();
  ctx.translate(0, 528);
  drawFlyerPriceAccent(ctx, data.priceAccent, data.accentColor);
  ctx.restore();
  ctx.shadowBlur = 16;
  ctx.shadowColor = "rgba(0,0,0,.85)";
  ctx.textAlign = "right";
  ctx.fillStyle = data.textColor;
  ctx.font = "900 17px Arial";
  ctx.fillText("PRECIO", 990, 1683);
  const priceSize = Math.round((82 * data.priceScale) / 100);
  ctx.font = `900 ${priceSize}px ${data.priceFont}`;
  if (data.priceTypography === "spray") {
    const priceGradient = ctx.createLinearGradient(690, 1160, 990, 1270);
    priceGradient.addColorStop(0, "#ffe17d");
    priceGradient.addColorStop(0.45, "#ff4b22");
    priceGradient.addColorStop(1, "#df0019");
    ctx.fillStyle = priceGradient;
  } else if (data.priceTypography === "chrome") {
    const priceGradient = ctx.createLinearGradient(700, 1160, 700, 1280);
    priceGradient.addColorStop(0, "#fff");
    priceGradient.addColorStop(0.36, "#77808d");
    priceGradient.addColorStop(0.58, "#f8fbff");
    priceGradient.addColorStop(1, "#4a5360");
    ctx.fillStyle = priceGradient;
  }
  ctx.fillText(`S/ ${data.price}`, 990, 1778);
  ctx.restore();
}
function drawFlyerPriceAccent(
  ctx: CanvasRenderingContext2D,
  type: FlyerPriceAccent,
  color: string,
) {
  if (type === "none") return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const stroke =
    type === "red-sketch"
      ? "#f11b26"
      : type === "white-sketch"
        ? "#fff"
        : color;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = type === "sparkle-oval" ? 10 : 8;
  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.ellipse(820, 1210, 205, 82, -0.05, 0, Math.PI * 2);
  ctx.stroke();
  if (type === "red-sketch" || type === "white-sketch") {
    ctx.globalAlpha = 0.86;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(825, 1204, 225, 68, 0.08, 0.12, Math.PI * 1.92);
    ctx.stroke();
  }
  if (type === "sparkle-oval") {
    ctx.fillStyle = stroke;
    ctx.shadowColor = stroke;
    ctx.shadowBlur = 14;
    ctx.font = "68px Arial";
    ctx.textAlign = "center";
    ctx.fillText("✦", 620, 1260);
    ctx.fillText("✦", 1015, 1148);
  }
  if (type === "arrow-oval") {
    ctx.fillStyle = stroke;
    ctx.font = "900 58px Arial";
    ctx.textAlign = "center";
    ctx.fillText("↓", 680, 1108);
    ctx.fillText("↓", 820, 1090);
    ctx.fillText("↓", 960, 1110);
  }
  ctx.restore();
}
function flyerHeadlineSize(type: FlyerTypography) {
  return type === "poster"
    ? 92
    : type === "intentions"
      ? 112
      : type === "spray"
        ? 128
        : type === "signature"
          ? 102
          : type === "restore"
            ? 98
            : type === "chrome"
              ? 94
              : 88;
}
function flyerCanvasFont(font: string) {
  return (
    (
      {
        "var(--font-outfit)": "Outfit",
        "var(--font-space)": "Space Grotesk",
        "var(--font-playfair)": "Playfair Display",
        "var(--font-cormorant)": "Cormorant Garamond",
        "var(--font-bebas)": "Bebas Neue",
        "var(--font-oswald)": "Oswald",
        "var(--font-abril)": "Abril Fatface",
        "var(--font-cinzel)": "Cinzel",
        "var(--font-lobster)": "Lobster",
        "var(--font-pacifico)": "Pacifico",
      } as Record<string, string>
    )[font] || font
  );
}
function drawFlyerOrnaments(
  ctx: CanvasRenderingContext2D,
  type: FlyerOrnament,
  color: string,
  verticalScale = 1,
) {
  if (type === "none") return;
  ctx.save();
  ctx.textAlign = "center";
  ctx.shadowColor = "#fff";
  ctx.shadowBlur = 16;
  const gradient = ctx.createLinearGradient(0, 350, 0, 930);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.45, color);
  gradient.addColorStop(1, "#7d8794");
  ctx.fillStyle = gradient;
  if (type === "orbit") {
    ctx.font = "120px Arial";
    ctx.fillText("◌", 885, 500 * verticalScale);
    ctx.font = "58px Arial";
    ctx.fillText("✦", 885, 500 * verticalScale);
  } else if (type === "shooting") {
    ctx.font = "110px Arial";
    ctx.fillText("✦", 865, 565 * verticalScale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(830, 600 * verticalScale);
    ctx.lineTo(680, 735 * verticalScale);
    ctx.stroke();
  } else {
    const points =
      type === "chrome"
        ? [
            [120, 520, 86],
            [900, 700, 116],
            [790, 960, 60],
            [230, 850, 52],
          ]
        : [
            [110, 560, 60],
            [915, 680, 74],
            [820, 950, 44],
          ];
    for (const [px, py, size] of points) {
      ctx.font = `${size}px Arial`;
      ctx.fillText("✦", px, py * verticalScale);
    }
  }
  ctx.restore();
}
function drawFlyerSourceCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const dims = flyerSourceSize(source),
    scale = Math.max(w / dims.width, h / dims.height),
    sw = w / scale,
    sh = h / scale,
    sx = (dims.width - sw) / 2,
    sy = (dims.height - sh) / 2;
  ctx.drawImage(source, sx, sy, sw, sh, x, y, w, h);
}
function drawFlyerSourceContain(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const dims = flyerSourceSize(source),
    scale = Math.min(w / dims.width, h / dims.height),
    dw = dims.width * scale,
    dh = dims.height * scale;
  ctx.drawImage(source, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
function flyerSourceSize(source: CanvasImageSource) {
  if (source instanceof HTMLVideoElement)
    return { width: source.videoWidth, height: source.videoHeight };
  if (source instanceof ImageBitmap)
    return { width: source.width, height: source.height };
  return { width: 1080, height: 1350 };
}
function flyerFileName(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "catalogo"
  );
}
async function flyerOriginalFile(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("invalid_image");
  const blob = await response.blob();
  const type = ["image/png", "image/jpeg", "image/webp"].includes(blob.type)
    ? blob.type
    : "image/jpeg";
  const extension = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  return new File([blob], `producto.${extension}`, { type });
}
function blobAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("invalid_image"));
    reader.readAsDataURL(blob);
  });
}
function downloadFlyerBlob(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1800);
}
async function captureFlyerPreview(node: HTMLElement) {
  await document.fonts.ready;
  const { toCanvas } = await import("html-to-image");
  return toCanvas(node, {
    width: node.offsetWidth,
    height: node.offsetHeight,
    canvasWidth: 1080,
    canvasHeight: 1920,
    backgroundColor: "#10131c",
    cacheBust: true,
    filter: (child) =>
      !(child instanceof HTMLElement) ||
      !child.classList.contains("flyer-product-scale"),
  });
}
async function exportLayeredFlyerMp4(
  data: LayeredFlyerData,
  name: string,
  capturedPreview?: HTMLCanvasElement,
) {
  const browserWindow = window as unknown as {
    VideoEncoder?: any;
    VideoFrame?: any;
  };
  if (!browserWindow.VideoEncoder || !browserWindow.VideoFrame)
    throw new Error("video_unsupported");
  const { Muxer, ArrayBufferTarget } = await import("mp4-muxer");
  const width = 720,
    height = 1280,
    fps = 24,
    seconds = 5,
    total = fps * seconds;
  const config = {
    codec: "avc1.42001f",
    width,
    height,
    bitrate: 3_500_000,
    framerate: fps,
  };
  const support = await browserWindow.VideoEncoder.isConfigSupported(config);
  if (!support.supported) throw new Error("video_unsupported");
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: "avc", width, height, frameRate: fps },
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });
  let encodeError: Error | undefined;
  const encoder = new browserWindow.VideoEncoder({
    output: (chunk: any, meta: any) => muxer.addVideoChunk(chunk, meta),
    error: (cause: any) => {
      encodeError = cause instanceof Error ? cause : new Error("encode");
    },
  });
  encoder.configure(config);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const assets = capturedPreview ? {} : await prepareLayeredFlyerAssets(data);
  try {
    if (assets.backgroundVideo) {
      assets.backgroundVideo.currentTime = 0;
      await assets.backgroundVideo.play();
    }
    const started = performance.now();
    for (let i = 0; i < total; i++) {
      if (assets.backgroundVideo) {
        const targetTime = started + (i * 1000) / fps,
          wait = targetTime - performance.now();
        if (wait > 1) await new Promise((resolve) => setTimeout(resolve, wait));
      }
      if (capturedPreview)
        ctx.drawImage(capturedPreview, 0, 0, width, height);
      else drawLayeredFlyerFrame(ctx, assets, data, width, height);
      const frame = new browserWindow.VideoFrame(canvas, {
        timestamp: Math.round((i * 1_000_000) / fps),
        duration: Math.round(1_000_000 / fps),
      });
      encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();
    }
    await encoder.flush();
    if (encodeError) throw encodeError;
    muxer.finalize();
    if (!target.buffer) throw new Error("encode");
    downloadFlyerBlob(new Blob([target.buffer], { type: "video/mp4" }), name);
  } finally {
    encoder.close();
    cleanupLayeredFlyerAssets(assets);
  }
}

function buildFlyerAIPrompt(
  style: FlyerTemplate,
  scope: "photo" | "model" | "category",
  subject: string,
  description: string,
) {
  const styleDescription: Record<FlyerTemplate, string> = {
    "street-pack":
      "bold premium streetwear campaign, clean light editorial background, layered garment composition, high-fashion ecommerce lighting",
    sky: "urban youth campaign with a sophisticated deep blue sky atmosphere, soft clouds and warm cinematic light",
    neon: "dark luxury streetwear campaign, black and burgundy neon atmosphere, dramatic rim lighting and subtle texture",
    editorial:
      "minimal beige luxury editorial, soft architectural shadows, refined magazine styling and warm studio light",
    premium:
      "bright premium ecommerce advertising, clean white studio, refined purple accents and polished commercial lighting",
  };
  const composition =
    scope === "photo"
      ? "Use reference image 0 as the single hero product and create one powerful product-focused composition."
      : scope === "model"
        ? "All reference images show variants or views of the same model. Present them as one coherent premium collection while preserving every real color, print and garment detail."
        : "The reference images are different products from the same category. Create a balanced campaign group composition with each real product recognizable.";
  return `Create a vertical 4:5 premium fashion advertising background for ${subject}. ${styleDescription[style]}. ${composition} Preserve the exact product shapes, colors, prints, logos, stitching and proportions from the reference images; do not invent or replace the garments. Keep the garment as the clear hero, sharp and large, with clean negative space in the upper left and lower area for later typography. Product details: ${description.slice(0, 240)}. No text, no letters, no numbers, no prices, no logos, no watermarks, no buttons, no fake brand marks. Photorealistic commercial advertising, crisp fabric texture, polished lighting, high detail, no blur.`;
}

async function flyerReferenceFile(url: string, index: number) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("invalid_image");
  const bitmap = await createImageBitmap(await response.blob());
  const canvas = document.createElement("canvas");
  canvas.width = 500;
  canvas.height = 500;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("invalid_image");
  }
  ctx.fillStyle = "#f2f2f2";
  ctx.fillRect(0, 0, 500, 500);
  const scale = Math.min(470 / bitmap.width, 470 / bitmap.height),
    width = bitmap.width * scale,
    height = bitmap.height * scale;
  ctx.drawImage(bitmap, (500 - width) / 2, (500 - height) / 2, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.9),
  );
  if (!blob) throw new Error("invalid_image");
  return new File([blob], `reference-${index}.jpg`, { type: "image/jpeg" });
}

async function drawFinalAIFlyer(
  ctx: CanvasRenderingContext2D,
  image: string,
  refs: string[],
  d: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
  },
) {
  await drawFlyerImage(ctx, image, 0, 0, 1080, 1350);
  const shade = ctx.createLinearGradient(0, 0, 0, 1350);
  shade.addColorStop(0, "rgba(0,0,0,.62)");
  shade.addColorStop(0.42, "rgba(0,0,0,.08)");
  shade.addColorStop(0.68, "rgba(0,0,0,.12)");
  shade.addColorStop(1, "rgba(0,0,0,.86)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "rgba(8,10,15,.58)";
  roundedRect(ctx, 52, 42, 500, 258, 26);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.22)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.font = "900 26px Arial";
  ctx.fillText(d.store.name.toUpperCase(), 82, 94);
  ctx.fillStyle = d.store.accent;
  ctx.font = "900 19px Arial";
  ctx.fillText("NUEVO DROP · META ADS", 82, 140);
  ctx.fillStyle = "#fff";
  ctx.font = "900 64px Arial";
  drawFlyerText(ctx, d.headline.toUpperCase(), 82, 205, 425, 64);
  ctx.fillStyle = "rgba(6,10,18,.86)";
  roundedRect(ctx, 52, 1060, 976, 222, 30);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.18)";
  ctx.stroke();
  ctx.fillStyle = d.store.accent;
  ctx.font = "900 18px Arial";
  ctx.fillText("MODELO SELECCIONADO", 86, 1115);
  ctx.fillStyle = "#fff";
  ctx.font = "900 34px Arial";
  drawFlyerText(ctx, d.subject.toUpperCase(), 86, 1164, 510, 38);
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.font = "500 22px Arial";
  drawFlyerText(
    ctx,
    (d.description || "Producto premium con entrega rápida").slice(0, 105),
    86,
    1220,
    540,
    29,
  );
  ctx.fillStyle = "#fff";
  ctx.font = "900 62px Arial";
  ctx.fillText(`S/ ${d.price}`, 680, 1165);
  ctx.fillStyle = d.store.buttonColor;
  roundedRect(ctx, 662, 1194, 320, 66, 33);
  ctx.fill();
  ctx.fillStyle = contrastText(d.store.buttonColor);
  ctx.textAlign = "center";
  ctx.font = "900 20px Arial";
  ctx.fillText("PIDE POR WHATSAPP →", 822, 1236);
  if (refs.length) {
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,255,255,.88)";
    ctx.font = "900 16px Arial";
    ctx.fillText("COLORES / VISTAS", 692, 1012);
    for (let i = 0; i < Math.min(refs.length, 4); i++) {
      await drawFlyerImage(ctx, refs[i], 692 + i * 78, 920, 66, 76);
      ctx.strokeStyle = i === 0 ? d.store.accent : "rgba(255,255,255,.55)";
      ctx.lineWidth = i === 0 ? 5 : 2;
      roundedRect(ctx, 692 + i * 78, 920, 66, 76, 12);
      ctx.stroke();
    }
  }
  ctx.textAlign = "left";
}
async function drawEditableFlyer(
  ctx: CanvasRenderingContext2D,
  background: string,
  images: string[],
  d: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
    font: string;
    textScale: number;
    textX: number;
    textY: number;
    referenceStyle: "catalog" | "tech" | "street" | "premium";
  },
) {
  await drawFlyerImage(ctx, background, 0, 0, 1080, 1350);
  const dark = d.referenceStyle === "street" || d.referenceStyle === "tech";
  const overlay = ctx.createLinearGradient(0, 0, 0, 1350);
  overlay.addColorStop(0, dark ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.18)");
  overlay.addColorStop(0.5, "rgba(0,0,0,.03)");
  overlay.addColorStop(1, dark ? "rgba(0,0,0,.72)" : "rgba(255,255,255,.82)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, 1080, 1350);
  const color = dark ? "#fff" : "#111",
    muted = dark ? "rgba(255,255,255,.72)" : "rgba(17,17,17,.68)";
  const x = Math.round((1080 * d.textX) / 100),
    y = Math.round((1350 * d.textY) / 100),
    scale = d.textScale / 100;
  ctx.textAlign = "left";
  ctx.fillStyle = color;
  ctx.font = `900 ${Math.round(24 * scale)}px ${d.font}`;
  ctx.fillText(d.store.name.toUpperCase(), x, y);
  ctx.font = `900 ${Math.round(72 * scale)}px ${d.font}`;
  drawFlyerText(
    ctx,
    d.headline.toUpperCase(),
    x,
    y + 82 * scale,
    760,
    76 * scale,
  );
  const hero = images[0];
  if (hero) await drawFlyerImage(ctx, hero, 360, 250, 610, 660);
  if (images.length > 1) {
    ctx.fillStyle = dark ? "rgba(0,0,0,.55)" : "rgba(255,255,255,.82)";
    roundedRect(ctx, 58, 850, 455, 126, 22);
    ctx.fill();
    for (let i = 0; i < Math.min(4, images.length); i++) {
      await drawFlyerImage(ctx, images[i], 82 + i * 102, 876, 82, 82);
      ctx.strokeStyle =
        i === 0 ? d.store.accent : dark ? "#ffffff66" : "#11111133";
      ctx.lineWidth = i === 0 ? 5 : 2;
      roundedRect(ctx, 82 + i * 102, 876, 82, 82, 15);
      ctx.stroke();
    }
  }
  ctx.fillStyle = dark ? "rgba(3,7,13,.88)" : "rgba(255,255,255,.92)";
  roundedRect(ctx, 58, 1050, 964, 230, 28);
  ctx.fill();
  ctx.strokeStyle = dark ? "rgba(255,255,255,.16)" : "rgba(17,17,17,.12)";
  ctx.stroke();
  ctx.fillStyle = d.store.accent;
  ctx.font = `900 ${Math.round(18 * scale)}px Arial`;
  ctx.fillText(
    d.referenceStyle === "tech" ? "CARACTERÍSTICAS" : "MODELO DESTACADO",
    92,
    1108,
  );
  ctx.fillStyle = color;
  ctx.font = `900 ${Math.round(34 * scale)}px ${d.font}`;
  drawFlyerText(ctx, d.subject.toUpperCase(), 92, 1160, 520, 38 * scale);
  ctx.fillStyle = muted;
  ctx.font = `500 ${Math.round(20 * scale)}px Arial`;
  drawFlyerText(
    ctx,
    (d.description || "Producto listo para vender por WhatsApp").slice(0, 110),
    92,
    1216,
    540,
    28,
  );
  ctx.fillStyle = color;
  ctx.font = `900 ${Math.round(58 * scale)}px Arial`;
  ctx.fillText(`S/ ${d.price}`, 690, 1158);
  ctx.fillStyle = d.store.buttonColor;
  roundedRect(ctx, 676, 1190, 305, 66, 33);
  ctx.fill();
  ctx.fillStyle = contrastText(d.store.buttonColor);
  ctx.textAlign = "center";
  ctx.font = "900 18px Arial";
  ctx.fillText("PIDE POR WHATSAPP →", 828, 1232);
  ctx.textAlign = "left";
  if (d.referenceStyle === "tech") {
    drawMiniFeature(ctx, 704, 1035, "TELA", "PREMIUM", dark);
    drawMiniFeature(ctx, 824, 1035, "CORTE", "URBANO", dark);
    drawMiniFeature(ctx, 944, 1035, "LISTO", "ENTREGA", dark);
  }
}
async function drawFashionFlyer(
  ctx: CanvasRenderingContext2D,
  style: FlyerTemplate,
  images: string[],
  data: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
  },
) {
  const list = [...images];
  while (list.length < 3) list.push(images[list.length % images.length]);
  if (style === "sky") return drawSkyFlyer(ctx, list, data);
  if (style === "neon") return drawNeonFlyer(ctx, list, data);
  if (style === "editorial") return drawEditorialFlyer(ctx, list, data);
  if (style === "premium") return drawPremiumFlyer(ctx, list, data);
  return drawStreetPackFlyer(ctx, list, data);
}
function drawMiniFeature(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  a: string,
  b: string,
  dark: boolean,
) {
  ctx.fillStyle = dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.06)";
  roundedRect(ctx, x, y, 88, 58, 14);
  ctx.fill();
  ctx.fillStyle = dark ? "#fff" : "#111";
  ctx.textAlign = "center";
  ctx.font = "900 12px Arial";
  ctx.fillText(a, x + 44, y + 24);
  ctx.font = "700 10px Arial";
  ctx.fillText(b, x + 44, y + 42);
  ctx.textAlign = "left";
}
async function drawStreetPackFlyer(
  ctx: CanvasRenderingContext2D,
  images: string[],
  d: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
  },
) {
  ctx.fillStyle = "#f4f2ef";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "#111";
  ctx.textAlign = "center";
  ctx.font = "900 27px Arial";
  ctx.fillText(d.store.name.toUpperCase(), 540, 58);
  ctx.font = "900 76px Arial";
  drawCenteredFlyerText(ctx, d.headline.toUpperCase(), 540, 145, 930, 76);
  ctx.fillStyle = "#111";
  roundedRect(ctx, 280, 230, 520, 60, 5);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "800 30px Arial";
  ctx.fillText(d.subject.toUpperCase(), 540, 270);
  await Promise.all([
    drawFlyerImage(ctx, images[0], 35, 340, 410, 620),
    drawFlyerImage(ctx, images[1], 635, 340, 410, 620),
    drawFlyerImage(ctx, images[2], 300, 520, 480, 650),
  ]);
  ctx.fillStyle = "#080808";
  roundedRect(ctx, 760, 950, 250, 135, 10);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "700 22px Arial";
  ctx.fillText("PRECIO ESPECIAL", 885, 990);
  ctx.font = "900 56px Arial";
  ctx.fillText(`S/ ${d.price}`, 885, 1055);
  drawBenefitRow(
    ctx,
    ["ALGODÓN PREMIUM", "CORTE OVERSIZED", "ESTILO URBANO"],
    1120,
    "#111",
  );
  ctx.font = "700 19px Arial";
  ctx.fillText("VISTE MEJOR · DESTACA MÁS", 540, 1305);
  ctx.textAlign = "left";
}
async function drawSkyFlyer(
  ctx: CanvasRenderingContext2D,
  images: string[],
  d: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
  },
) {
  const sky = ctx.createLinearGradient(0, 0, 0, 1350);
  sky.addColorStop(0, "#19385e");
  sky.addColorStop(0.62, "#395b7b");
  sky.addColorStop(1, "#d8c3a0");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1080, 1350);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = `rgba(255,238,207,${0.12 + (i % 4) * 0.04})`;
    ctx.beginPath();
    ctx.arc(
      (i * 137) % 1180,
      770 + (i % 5) * 100,
      110 + (i % 3) * 45,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.font = "900 30px Arial";
  ctx.fillText(d.store.name.toUpperCase(), 540, 60);
  ctx.font = "900 64px Arial";
  drawCenteredFlyerText(ctx, d.headline.toUpperCase(), 540, 130, 930, 68);
  await drawFlyerImage(ctx, images[0], 130, 220, 820, 470);
  await drawFlyerImage(ctx, images[1], 130, 770, 820, 470);
  ctx.fillStyle = "#fff";
  roundedRect(ctx, 310, 700, 460, 52, 26);
  ctx.fill();
  ctx.fillStyle = "#17334f";
  ctx.font = "900 22px Arial";
  ctx.fillText(`${d.subject.toUpperCase()} · S/ ${d.price}`, 540, 734);
  ctx.textAlign = "left";
}
async function drawNeonFlyer(
  ctx: CanvasRenderingContext2D,
  images: string[],
  d: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
  },
) {
  const g = ctx.createRadialGradient(780, 430, 40, 540, 600, 880);
  g.addColorStop(0, "#8e194d");
  g.addColorStop(0.5, "#2c0a25");
  g.addColorStop(1, "#07070b");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#ff236d";
  ctx.font = "900 220px Arial";
  ctx.fillText("GHOST", 20, 260);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#fff";
  ctx.font = "900 28px Arial";
  ctx.fillText(d.store.name.toUpperCase(), 55, 62);
  await drawFlyerImage(ctx, images[0], 105, 175, 870, 850);
  ctx.fillStyle = "#ff3c78";
  ctx.textAlign = "center";
  ctx.font = "900 38px Arial";
  ctx.fillText(d.headline.toUpperCase(), 540, 1080);
  ctx.fillStyle = "#fff";
  ctx.font = "700 19px Arial";
  ctx.fillText(`${d.subject.toUpperCase()} · S/ ${d.price}`, 540, 1120);
  drawBenefitRow(
    ctx,
    ["TELA PREMIUM", "DISEÑO EXCLUSIVO", "DROP LIMITADO"],
    1190,
    "#ff3c78",
  );
  ctx.textAlign = "left";
}
async function drawEditorialFlyer(
  ctx: CanvasRenderingContext2D,
  images: string[],
  d: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
  },
) {
  ctx.fillStyle = "#eee9df";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "#181818";
  ctx.textAlign = "center";
  ctx.font = "500 18px Georgia";
  ctx.fillText("CALIDAD · ESTILO · IDENTIDAD", 540, 48);
  ctx.font = "700 64px Georgia";
  ctx.fillText(d.store.name.toUpperCase(), 540, 120);
  ctx.fillStyle = "#8d2529";
  ctx.font = "700 21px Arial";
  ctx.fillText(d.headline.toUpperCase(), 540, 162);
  await Promise.all([
    drawFlyerImage(ctx, images[0], 85, 255, 445, 770),
    drawFlyerImage(ctx, images[1], 550, 255, 445, 770),
  ]);
  ctx.fillStyle = "#181818";
  ctx.font = "900 30px Arial";
  ctx.fillText(d.subject.toUpperCase(), 540, 1082);
  drawBenefitRow(
    ctx,
    ["PREMIUM", "DURABILIDAD", "COMODIDAD", "DISEÑO ÚNICO"],
    1140,
    "#722126",
  );
  ctx.fillStyle = "#722126";
  ctx.font = "900 42px Arial";
  ctx.fillText(`S/ ${d.price}`, 540, 1295);
  ctx.textAlign = "left";
}
async function drawPremiumFlyer(
  ctx: CanvasRenderingContext2D,
  images: string[],
  d: {
    headline: string;
    subject: string;
    price: number;
    description: string;
    store: Store;
  },
) {
  ctx.fillStyle = "#faf9f7";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = d.store.accent;
  ctx.fillRect(48, 48, 105, 72);
  ctx.fillStyle = "#fff";
  ctx.font = "900 20px Arial";
  ctx.fillText(d.store.name.slice(0, 9).toUpperCase(), 58, 88);
  ctx.fillStyle = "#111118";
  ctx.font = "900 82px Arial";
  drawFlyerText(ctx, d.headline.toUpperCase(), 48, 210, 440, 86);
  ctx.fillStyle = d.store.accent;
  ctx.font = "800 34px Arial";
  ctx.fillText(d.subject.toUpperCase(), 48, 415);
  await drawFlyerImage(ctx, images[0], 330, 170, 710, 900);
  const items = [
    "100% ALGODÓN",
    "CORTE RELAJADO",
    "TALLAS DISPONIBLES",
    "COSTURA REFORZADA",
  ];
  items.forEach((item, i) => {
    ctx.strokeStyle = "#d9d6d2";
    ctx.lineWidth = 2;
    roundedRect(ctx, 48, 500 + i * 140, 260, 108, 18);
    ctx.stroke();
    ctx.fillStyle = d.store.accent;
    ctx.beginPath();
    ctx.arc(82, 554 + i * 140, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#16161b";
    ctx.font = "800 19px Arial";
    drawFlyerText(ctx, item, 115, 548 + i * 140, 175, 24);
  });
  ctx.fillStyle = d.store.buttonColor;
  roundedRect(ctx, 48, 1195, 360, 82, 18);
  ctx.fill();
  ctx.fillStyle = contrastText(d.store.buttonColor);
  ctx.font = "900 25px Arial";
  ctx.fillText("PIDE AHORA  →", 92, 1247);
  ctx.fillStyle = "#111118";
  ctx.textAlign = "right";
  ctx.font = "900 42px Arial";
  ctx.fillText(`S/ ${d.price}`, 1018, 1248);
  ctx.textAlign = "left";
}
function drawCenteredFlyerText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const previous = ctx.textAlign;
  ctx.textAlign = "center";
  const words = text.split(" ");
  let line = "",
    lineY = y;
  for (const word of words) {
    const test = `${line}${word} `;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, lineY);
      line = word + " ";
      lineY += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line.trim(), x, lineY);
  ctx.textAlign = previous;
}
function drawBenefitRow(
  ctx: CanvasRenderingContext2D,
  items: string[],
  y: number,
  color: string,
) {
  const width = 900 / items.length;
  ctx.textAlign = "center";
  items.forEach((item, index) => {
    const x = 90 + width * index + width / 2;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = "800 16px Arial";
    drawCenteredFlyerText(ctx, item, x, y + 55, width - 20, 19);
  });
  ctx.textAlign = "left";
}
async function drawFlyerImage(
  ctx: CanvasRenderingContext2D,
  url: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("image");
  const bitmap = await createImageBitmap(await response.blob());
  const scale = Math.max(w / bitmap.width, h / bitmap.height),
    sw = w / scale,
    sh = h / scale,
    sx = (bitmap.width - sw) / 2,
    sy = (bitmap.height - sh) / 2;
  ctx.save();
  roundedRect(ctx, x, y, w, h, 24);
  ctx.clip();
  ctx.drawImage(bitmap, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
  bitmap.close();
}
function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function drawFlyerText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(" ");
  let line = "",
    lineY = y;
  for (const word of words) {
    const test = `${line}${word} `;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, lineY);
      line = word + " ";
      lineY += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line.trim(), x, lineY);
}

function ProductEditor({
  p,
  template = "ropa",
  sizesEnabled = true,
  categories = [],
  audienceEnabled = false,
  close,
  save,
}: {
  p: Product;
  template?: TemplateKey;
  sizesEnabled?: boolean;
  categories?: { key: string; label: string }[];
  audienceEnabled?: boolean;
  close: () => void;
  save: (p: Product) => void;
}) {
  const foodVariants = template === "restaurantes" || template === "comida-rapida";
  const variantLabel = foodVariants ? "Tipo" : "Color";
  const [d, setD] = useState({
    ...p,
    options: [{
      name: "Color",
      values: (() => {
        const values = (p.options || [])
          .filter((group) => group.name.toLowerCase().includes("color"))
          .flatMap((group) => group.values);
        return values.length ? values.map((value) => {
          const parsed = parseOptionValue(value);
          return foodVariants && /^Color \d+$/i.test(parsed.label)
            ? colorValue(parsed.label.replace(/^Color/i, "Tipo"), parsed.color || "#8d96a5", parsed.image, parsed.video)
            : value;
        }) : [colorValue(`${variantLabel} 1`, "#8d96a5")];
      })(),
    }],
    whatsappMessage: p.whatsappMessage || "",
  });
  const sizeChoices = ["XS", "S", "M", "L", "XL", "XXL"];
  const existingSizes = (p.options || []).find((group) => group.name.toLowerCase().includes("talla"))?.values || [];
  const [selectedSizes, setSelectedSizes] = useState<string[]>(existingSizes);
  const f = (k: keyof Product, v: string | number | boolean | OptionGroup[]) =>
    setD((x) => ({ ...x, [k]: v }));
  const updateGroupName = (i: number, value: string) =>
    f(
      "options",
      (d.options || []).map((g, n) => (n === i ? { ...g, name: value } : g)),
    );
  const updateGroupValues = (i: number, values: string[]) =>
    f(
      "options",
      (d.options || []).map((g, n) => (n === i ? { ...g, values } : g)),
    );
  const addGroup = (name: string) =>
    f("options", [...(d.options || []), { name, values: [] }]);
  const removeGroup = (i: number) =>
    f(
      "options",
      (d.options || []).filter((_, n) => n !== i),
    );
  return (
    <div className="modal-bg">
      <form
        className="product-editor"
        onSubmit={(e) => {
          e.preventDefault();
          const firstPhoto = d.options
            .flatMap((group) => group.values)
            .map(parseOptionValue)
            .find((value) => value.image)?.image;
          const nonColor = (p.options || []).filter(group => !group.name.toLowerCase().includes("color") && !group.name.toLowerCase().includes("talla"));
          const sizeGroup = selectedSizes.length ? [{ name: "Talla", values: selectedSizes }] : [];
          save({ ...d, image: firstPhoto || d.image, options: [...d.options, ...sizeGroup, ...nonColor] });
        }}
      >
        <div className="editor-head">
          <div>
            <small>{d.id ? "EDITAR PRODUCTO" : "NUEVO PRODUCTO"}</small>
            <h2>{d.name || "Sin nombre"}</h2>
          </div>
          <button type="button" onClick={close}>
            ×
          </button>
        </div>
        <label>
          Nombre
          <input
            required
            value={d.name}
            onChange={(e) => f("name", e.target.value)}
          />
        </label>
        <label>
          Categoría
          <select
            required
            value={d.category}
            onChange={(e) => f("category", e.target.value)}
          >
            {!categories.some((category) => category.key === d.category) && d.category && (
              <option value={d.category}>{d.category}</option>
            )}
            <option value="" disabled>Selecciona una categoría</option>
            {categories.map((category) => (
              <option key={category.key} value={category.key}>{category.label}</option>
            ))}
          </select>
        </label>
        {audienceEnabled && <label>Tipo de público<select value={d.audience||"all"} onChange={(event)=>f("audience",event.target.value)}><option value="all">Todos</option><option value="men">Hombre</option><option value="women">Mujer</option></select></label>}
        <label>
          Descripción
          <input
            value={d.description}
            onChange={(e) => f("description", e.target.value)}
          />
        </label>
        <div className="two">
          <label>
            Precio
            <input
              type="number"
              value={d.price || ""}
              onChange={(e) => f("price", e.target.value === "" ? 0 : Number(e.target.value))}
            />
          </label>
          <label>
            Precio anterior
            <input
              type="number"
              value={d.oldPrice || ""}
              onChange={(e) => f("oldPrice", e.target.value === "" ? 0 : Number(e.target.value))}
            />
          </label>
        </div>
        {!foodVariants && sizesEnabled && <fieldset className="size-selector">
          <legend>Tallas disponibles</legend>
          <div>
            {sizeChoices.map((size) => (
              <label key={size} className="size-choice">
                <input
                  type="checkbox"
                  checked={selectedSizes.includes(size)}
                  onChange={(e) => setSelectedSizes((current) => e.target.checked ? [...current, size] : current.filter((item) => item !== size))}
                />
                <span>{size}</span>
              </label>
            ))}
          </div>
        </fieldset>}
        <section className="options-editor">
          {d.options.slice(0, 1).map((group, i) => (
            <OptionGroupEditor
              key={i}
              variantLabel={variantLabel}
              group={group}
              updateName={(value) => updateGroupName(i, value)}
              updateValues={(values) => updateGroupValues(i, values)}
              remove={() => removeGroup(i)}
            />
          ))}
        </section>
        <label>
          Mensaje de WhatsApp para este artículo
          <textarea
            rows={5}
            value={d.whatsappMessage}
            onChange={(e) => f("whatsappMessage", e.target.value)}
            placeholder={
              "Hola, quiero pedir {producto}.\n{opciones}\nPrecio: S/ {precio}"
            }
          />
          <small className="field-help">
            Puedes usar: {"{producto}"}, {"{precio}"} y {"{opciones}"}. La
            galería no agrega nombres de color al mensaje.
          </small>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={d.active}
            onChange={(e) => f("active", e.target.checked)}
          />{" "}
          Producto visible
        </label>
        <div className="editor-actions">
          <button type="button" onClick={close}>
            Cancelar
          </button>
          <button>Guardar producto</button>
        </div>
      </form>
    </div>
  );
}

function OptionGroupEditor({
  group,
  variantLabel = "Color",
  updateName,
  updateValues,
  remove,
}: {
  group: OptionGroup;
  variantLabel?: string;
  updateName: (value: string) => void;
  updateValues: (values: string[]) => void;
  remove: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [openColor, setOpenColor] = useState(
    optionLabel(group.values[0] || "Color 1"),
  );
  const isColor = group.name.toLowerCase().includes("color");
  const addValue = () => {
    const label = draft.trim();
    if (!label) return;
    updateValues([...group.values, label]);
    setDraft("");
  };
  const changeValue = (
    index: number,
    label: string,
    color?: string,
    image?: string,
  ) =>
    updateValues(
      group.values.map((value, i) => {
        if (i !== index) return value;
        const parsed = parseOptionValue(value);
        return isColor
          ? colorValue(
              label,
              color || colorSwatch(value),
              image === undefined ? parsed.image : image,
              parsed.video,
            )
          : label;
      }),
    );
  const removeValue = (index: number) =>
    updateValues(group.values.filter((_, i) => i !== index));
  const valueName = group.name.toLowerCase().includes("talla")
    ? "talla"
    : isColor
      ? "color"
      : "opción";
  async function uploadColorPhoto(index: number, file?: File) {
    if (!file) return;
    setUploadingIndex(index);
    setPhotoError("");
    const form = new FormData();
    form.append("file", await optimizeImageBeforeUpload(file));
    const response = await fetch("/api/upload", { method: "POST", body: form });
    if (response.ok) {
      const result = await response.json();
      const parsed = parseOptionValue(group.values[index]);
      changeValue(
        index,
        parsed.label,
        parsed.color || colorSwatch(group.values[index]),
        String(result.url),
      );
    } else setPhotoError("No se pudo subir la foto de color.");
    setUploadingIndex(null);
  }
  async function uploadColorAngles(index: number, files: FileList | null) {
    if (!files?.length) return;
    setUploadingIndex(index); setPhotoError("");
    const parsed = parseOptionValue(group.values[index]);
    const uploaded: { url: string; video: boolean }[] = [];
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file.type === "video/mp4" ? file : await optimizeImageBeforeUpload(file));
      const response = await fetch("/api/upload?template=" + encodeURIComponent(new URLSearchParams(location.search).get("catalogo") || "ropa"), { method: "POST", body: form });
      if (response.ok) {
        const result = await response.json();
        uploaded.push({ url: String(result.url), video: file.type === "video/mp4" });
      }
    }
    if (uploaded.length) {
      let next = [...group.values];
      for (const item of uploaded) {
        const sameColor = next.map((value, valueIndex) => ({ value, valueIndex, parsed: parseOptionValue(value) }))
          .filter((entry) => entry.parsed.label === parsed.label);
        if (item.video) {
          const existing = sameColor.find((entry) => entry.parsed.video);
          const encoded = colorValue(parsed.label, parsed.color || colorSwatch(group.values[index]), parsed.image, item.url);
          if (existing) next[existing.valueIndex] = encoded;
          else next.push(colorValue(parsed.label, parsed.color || colorSwatch(group.values[index]), "", item.url));
        } else {
          const placeholder = sameColor.find((entry) => !entry.parsed.image && !entry.parsed.video);
          if (placeholder) next[placeholder.valueIndex] = colorValue(parsed.label, parsed.color || colorSwatch(group.values[index]), item.url, placeholder.parsed.video);
          else next.push(colorValue(parsed.label, parsed.color || colorSwatch(group.values[index]), item.url));
        }
      }
      updateValues(next);
    } else setPhotoError("No se pudieron subir los archivos.");
    setUploadingIndex(null);
  }
  async function uploadCarouselPhotos(files: FileList | null) {
    if (!files?.length) return;
    setUploadingIndex(-1); setPhotoError("");
    const next = [...group.values];
    let number = new Set(next.map(optionLabel)).size + 1;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const form = new FormData();
      form.append("file", await optimizeImageBeforeUpload(file));
      const response = await fetch("/api/upload", { method: "POST", body: form });
      if (response.ok) {
        const result = await response.json();
        next.push(colorValue(`${variantLabel} ${number++}`, "#8d96a5", String(result.url)));
      }
    }
    if (next.length > group.values.length) updateValues(next);
    else setPhotoError("No se pudieron subir las fotos del carrusel.");
    setUploadingIndex(null);
  }
  async function uploadColorVideo(colorName: string, file?: File) {
    if (!file) return;
    setUploadingIndex(-2); setPhotoError("");
    const form = new FormData(); form.append("file", file);
    const response = await fetch("/api/upload?template=ropa", { method: "POST", body: form });
    if (response.ok) {
      const result = await response.json();
      const next = [...group.values];
      const entries = next.map((value, index) => ({ index, parsed: parseOptionValue(value) })).filter((item) => item.parsed.label === colorName);
      const videoEntry = entries.find((item) => item.parsed.video);
      const base = entries.find((item) => item.parsed.image) || entries[0];
      if (videoEntry) {
        const parsed = videoEntry.parsed;
        next[videoEntry.index] = colorValue(colorName, parsed.color || "#8d96a5", parsed.image, String(result.url));
      } else if (base) {
        next.push(colorValue(colorName, base.parsed.color || "#8d96a5", "", String(result.url)));
      }
      updateValues(next);
    } else setPhotoError("No se pudo subir el video.");
    setUploadingIndex(null);
  }
  if (isColor) {
    const colorNames = Array.from(
      new Set(group.values.map((value) => optionLabel(value))),
    );
    const activeColor = colorNames.includes(openColor) ? openColor : colorNames[0];
    const activePhotos = group.values
      .map((value, index) => ({ value, index, parsed: parseOptionValue(value) }))
      .filter((item) => item.parsed.label === activeColor);
    const activeImagePhotos = activePhotos.filter((item) => item.parsed.image);
    const addColorSlot = () => {
      const name = `${variantLabel} ${colorNames.length + 1}`;
      updateValues([
        ...group.values,
        colorValue(name, "#8d96a5"),
      ]);
      setOpenColor(name);
    };
    const renameColor = (nextName: string) => {
      updateValues(group.values.map((value) => {
        const parsed = parseOptionValue(value);
        return parsed.label === activeColor
          ? colorValue(nextName, parsed.color || "#8d96a5", parsed.image, parsed.video)
          : value;
      }));
      setOpenColor(nextName);
    };
    return (
      <article className="option-editor-card gallery-editor">
        <div className="option-editor-head">
          <div>
            <b>{variantLabel === "Tipo" ? "Tipos" : "Colores"}, fotos y videos del producto</b>
            <small>
              Escribe el {variantLabel.toLowerCase()} y sube fotos o videos MP4 (máximo 50 MB por video).
            </small>
          </div>
        </div>
        <section className="revolt-gallery-section">
          <b>Fotos del carrusel</b>
          <label className="revolt-file-picker">{uploadingIndex === -1 ? "Subiendo…" : "Elegir archivos"}<input type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={uploadingIndex !== null} onChange={(event) => uploadCarouselPhotos(event.target.files)} /></label>
        <div className="color-folder-list">
          {colorNames.map((name) => {
            const first = group.values.map(parseOptionValue).find((item) => item.label === name && (item.image || item.video));
            return (
              <div className={`color-folder${activeColor === name ? " active" : ""}`} key={name}>
                <button type="button" onClick={() => setOpenColor(name)}>
                  {first?.image || first?.video ? <ProductMedia src={first.image || first.video} alt={name} /> : <span>Sin archivos</span>}
                  <b>{name}</b>
                </button>
                <button
                  type="button"
                  onClick={() => updateValues(group.values.filter((value) => optionLabel(value) !== name))}
                  aria-label={`Eliminar ${name}`}
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
        </section>
        <section className="revolt-gallery-section video-by-color">
          <b>Video por color</b>
          <p>Cada foto corresponde a un color. El botón Ver video solo aparecerá cuando ese color tenga un video cargado.</p>
          {colorNames.map((name) => {
            const video = group.values.map(parseOptionValue).find((item) => item.label === name && item.video)?.video || "";
            return <div className="color-video-row" key={`video-${name}`}><strong>{name}</strong>{video && <small>Video cargado</small>}<label>{uploadingIndex === -2 ? "Subiendo…" : video ? "Cambiar video" : "Agregar video (opcional)"}<input type="file" accept="video/mp4" disabled={uploadingIndex !== null} onChange={(event) => uploadColorVideo(name, event.target.files?.[0])}/></label></div>;
          })}
        </section>
        {activeColor && (
          <section className="active-color-editor">
            <label>Nombre del {variantLabel.toLowerCase()}<input value={activeColor} onChange={(event) => renameColor(event.target.value)} /></label>
            <b>Fotos adicionales / ángulos</b>
            <small>La foto principal permanece en el carrusel; aquí agrega otros ángulos del mismo color.</small>
            <div className="variant-photo-grid active-color-photos">
              {activeImagePhotos.slice(1).map(({ index, parsed }) => (
                <div className="variant-photo-card" key={`${parsed.image}-${index}`}>
                  <ProductMedia src={parsed.image} alt={`${activeColor}, ángulo ${index + 1}`} />
                  <button type="button" onClick={() => removeValue(index)} aria-label="Borrar ángulo">×</button>
                </div>
              ))}
              <label className="add-color-photos">
                {uploadingIndex !== null ? "Subiendo…" : "+ Agregar ángulos"}
                <input type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={uploadingIndex !== null} onChange={(event) => uploadColorAngles(activePhotos[0].index, event.target.files)} />
              </label>
            </div>
          </section>
        )}
        {photoError && <p className="upload-error">{photoError}</p>}
        <button
          type="button"
          className="add-gallery-photo"
          onClick={addColorSlot}
        >
          + Agregar otro {variantLabel.toLowerCase()}
        </button>
      </article>
    );
  }
  return (
    <article className="option-editor-card">
      <div className="option-editor-head">
        <label>
          Nombre del grupo
          <input
            value={group.name}
            onChange={(e) => updateName(e.target.value)}
          />
        </label>
        <button type="button" className="remove-option-group" onClick={remove}>
          Quitar grupo
        </button>
      </div>
      <div className="option-value-list">
        {group.values.map((value, index) => {
          const parsed = parseOptionValue(value);
          return (
            <div className="option-value-row" key={index}>
              <input
                value={parsed.label}
                aria-label={`Nombre de ${valueName}`}
                onChange={(e) => changeValue(index, e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeValue(index)}
                aria-label={`Eliminar ${parsed.label}`}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
      <div className="option-value-add">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addValue();
            }
          }}
          placeholder={`Nueva ${valueName}`}
        />
        <button type="button" onClick={addValue}>
          + Agregar {valueName}
        </button>
      </div>
    </article>
  );
}

function NeoToggle({
  checked,
  change,
  label,
}: {
  checked: boolean;
  change: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="neo-toggle" aria-label={label}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => change(e.target.checked)}
      />
      <span className="neo-track">
        <i className="neo-grid"></i>
        <i className="neo-spectrum">
          <b></b>
          <b></b>
          <b></b>
          <b></b>
          <b></b>
        </i>
        <i className="neo-thumb">
          <b></b>
          <b></b>
          <b></b>
        </i>
      </span>
    </label>
  );
}

const imeramFormatURL="/api/tenants?format=imeram";
async function decodeImeramFormat(encoded:string){
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(encoded));
  if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("")!=="d198a63483b4ce11235897dd98af6181281bf85031194295383b8656e01e8964")throw Error("Formato no válido");
  const data=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0));
  const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}
function ImeramQuotes({products, storeId}:{products:Product[];storeId:number}) {
  const [source,setSource]=useState("");
  const [setup,setSetup]=useState(false);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    const ctrl=new AbortController();
    fetch(imeramFormatURL,{cache:"no-store",signal:ctrl.signal}).then(async r=>{
      if(r.status===204){setSetup(true);return;}
      if(!r.ok)throw Error("No se pudo abrir el formato.");
      const html=await decodeImeramFormat(await r.text());
      if(!ctrl.signal.aborted)setSource(html);
    }).catch(()=>{if(!ctrl.signal.aborted)setError("No se pudo cargar la cotización. Actualiza el panel y comprueba tu sesión.");});
    return ()=>ctrl.abort();
  },[storeId]);
  const srcDoc=useMemo(()=>{
    if(!source)return "";
    const items=products.filter(p=>p.active).map(({name,price,description,image})=>({
      name,price,image,unit:"Und",delivery:"Inmediato",
      model:description?.match(/Modelo:\s*([^·\n]+)/i)?.[1]?.trim()||"",
      brand:description?.match(/Marca:\s*([^·\n]+)/i)?.[1]?.trim()||""
    }));
    const payload=encodeURIComponent(JSON.stringify({storeId,items}));
    // Keep work in progress across admin sections, only for this page lifetime.
    return source
      .replace('<form id="bill">','<form id="bill" autocomplete="off">')
      .replace("let rows=db.draft.rows||[];", "const draftKey=key+':draft'; db.draft=parent[draftKey]||{}; let rows=db.draft.rows||[];")
      .replace("};save();calc()", "};parent[draftKey]=db.draft;calc()")
      .replace("const data=JSON.stringify(db);localStorage.setItem(key,data);prev=data;", "const data=JSON.stringify({...db,draft:{}});localStorage.setItem(key,data);prev=data;parent[draftKey]=db.draft;")
      .replace("Nueva cotización</h1>", "Nueva cotización</h1><small>Al recargar se limpia el borrador. El historial se conserva.</small>")
      // Use only the footer bundled in the administrator's verified template.
      .replace("doc.addImage(footImg,'PNG',27,669,543,88,'pie')",
        "doc.addImage(footImg,'PNG',33,i===pages?Math.min(y+44,665):669,546,88.38,'pie')")
      .replace('<div class="row"><button type="button" id="preview">',
        '<section style="padding:12px;background:white;border-radius:10px;margin:12px 0"><strong>Condiciones comerciales y datos de pago del PDF</strong><img id="quoteFooter" alt="Pie de página de IMERAM con condiciones, contacto y cuentas de pago" style="display:block;width:100%;max-width:1007px;height:auto;margin:10px auto 0"></section><div class="row"><button type="button" id="preview">')
      .replace("$('logo').src=headImg;", "$('logo').src=headImg; $('quoteFooter').src=footImg;")
      .replace('<!--CATALOG_DATA-->',()=>'<meta name="imeram-data" content="'+payload+'">');
  },[source,products,storeId]);
  async function provision(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const payload=String(new FormData(event.currentTarget).get("payload")||"").trim();
    setBusy(true);setError("");
    try{
      await decodeImeramFormat(payload);
      const r=await fetch(imeramFormatURL,{method:"POST",body:payload});
      if(!r.ok)throw Error(String(r.status));
      location.reload();
    }catch(e){setError("No se pudo preparar la tienda. "+String(e));setBusy(false);}
  }
  if(setup)return <form className="admin-card" onSubmit={provision}><h2>Activar IMERAM</h2><p>Configuración inicial de los cinco productos, la portada, el logo y el formato privado de cotización con IGV incluido.</p><textarea name="payload" aria-label="Configuración privada de IMERAM" required spellCheck={false} rows={2}/><button disabled={busy} className="admin-primary">Activar catálogo y formato</button><p role="status">{error}</p></form>;
  if(!source)return <p role="status">{error||"Cargando cotización…"}</p>;
  return <iframe onLoad={e=>setupRuc(e.currentTarget.contentDocument,storeId)} title="Cotizaciones de IMERAM" srcDoc={srcDoc} style={{width:"100%",height:"84vh",border:0,borderRadius:14}}/>;
}

// Render the original IMERAM WebP against the catalog background. Keep the
// white lettering on the two gear arcs and leave replacement logos untouched.
function imeramLogoProps(store: Pick<Store, "slug" | "logoUrl">) {
  if (store.slug !== "imeram" || !store.logoUrl.startsWith("data:image/webp;base64,UklGRmoiAABXRUJQVlA")) return {};
  return {
    style: { background: "transparent", objectFit: "contain" as const, borderRadius: 0, boxShadow: "none" },
    onLoad: ({currentTarget: img}: {currentTarget: HTMLImageElement}) => {
      if (img.src !== store.logoUrl || img.naturalWidth !== 385 || img.naturalHeight !== 236) return;
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = frame.data;
      for (let i=0; i<pixels.length; i+=4) {
        const x = (i/4) % canvas.width, y = Math.floor(i/4 / canvas.width);
        const radius = Math.hypot(x-181,y-131);
        if (radius > 63 && radius < 81 && ((y<94 && x>115 && x<245) || (y>182 && x>129 && x<232))) continue;
        const low = Math.min(pixels[i],pixels[i+1],pixels[i+2]);
        const high = Math.max(pixels[i],pixels[i+1],pixels[i+2]);
        const alpha = Math.min(1,Math.max(0,(high-low-26)/140));
        pixels[i+3] *= alpha;
        if (alpha > 0 && alpha < 1) {
          for (let c=i;c<i+3;c++) pixels[c] = 255-(255-pixels[c])/alpha;
        }
      }
      ctx.putImageData(frame,0,0);
      img.src = canvas.toDataURL();
    }
  };
}

function setupRuc(doc: Document|null,storeId:number) {
  const phone=doc?.querySelector<HTMLInputElement>("#phone");
  const reference=doc?.querySelector<HTMLInputElement>("#reference");
  if(!phone || !reference)return;
  phone.placeholder="Manual o del historial de este equipo";
  reference.placeholder="Manual o del historial de este equipo";
  function previousContact(n:string){
    try{
      const {records}=JSON.parse(localStorage.getItem("imeram.incluido.v2:"+storeId)||"{}");
      if(Array.isArray(records)){
        const record=records.find(r=>r && String(r.ruc).trim()===n);
        if(record)return [record.phone,record.reference].map(x=>typeof x==="string"?x.trim():"");
      }
    }catch{}
    return ["",""];
  }
  const ruc=doc?.querySelector<HTMLInputElement>("#ruc");
  const client=doc?.querySelector<HTMLInputElement>("#client");
  const address=doc?.querySelector<HTMLInputElement>("#address");
  if(!doc || !ruc || !client || !address || doc.getElementById("lookup-ruc"))return;
  const row=doc.createElement("div");
  row.id="lookup-ruc";
  row.style.cssText="grid-column:1/-1;display:flex;align-items:center;flex-wrap:wrap;gap:10px;font-size:13px";
  const btn=doc.createElement("button");
  btn.type="button";btn.className="primary";btn.textContent="Buscar RUC";
  const link=doc.createElement("a");
  link.href="https://www.gob.pe/565-consulta-de-ruc";
  link.target="_blank";link.rel="noopener noreferrer";link.textContent="Verificar en SUNAT ↗";
  const status=doc.createElement("span");
  status.setAttribute("role","status");
  const hint="OpenRUC · Solo empresas con RUC 20. DNI y RUC 10 se ingresan a mano.";
  status.textContent=hint;
  row.append(btn,link,status);
  const nameLabel=client.closest("label"), idLabel=ruc.closest("label");
  if(nameLabel && idLabel) {
    nameLabel.before(idLabel);
    nameLabel.after(row);
  }
  ruc.placeholder="Escribe el RUC aquí y pulsa Buscar RUC";
  client.placeholder="Se completa al buscar o puedes escribir el nombre";
  const normalize=(v:string)=>v.replace(/[\s.-]/g,"");
  const company=(v:string)=>/^20\d{9}$/.test(normalize(v));
  for(const field of [client,ruc]){
    field.addEventListener("keydown",e=>{
      if(e.key==="Enter" && company(field.value)){e.preventDefault();btn.click();}
    });
  }
  let last: string[]=[];
  ruc.addEventListener("input",()=>{
    status.textContent=hint;
    if(last.length && ruc.value!==last[0]){
      if(client.value===last[1])client.value="";
      if(address.value===last[2])address.value="";
      if(phone.value===last[3])phone.value="";
      if(reference.value===last[4])reference.value="";
      last=[];
    }
  });
  btn.onclick=async()=>{
    const fromName=company(client.value);
    const n=normalize(fromName ? client.value : ruc.value);
    if(fromName && ruc.value.trim() && normalize(ruc.value)!==n && !window.confirm("¿Usar el RUC "+n+" en lugar del documento anterior?"))return;
    if(!/^20\d{9}$/.test(n)){status.textContent="Ingresa un RUC de 11 dígitos que empiece en 20. Para los demás usa la consulta de SUNAT.";return;}
    if(fromName)client.value="";
    if(ruc.value!==n || fromName){
      ruc.value=n;
      ruc.dispatchEvent(new Event("input",{bubbles:true}));
    }
    const oldName=client.value,oldAddress=address.value;
    btn.disabled=true;status.textContent="Consultando OpenRUC…";
    try{
      const response=await fetch("https://www.openruc.com/api/ruc/"+n,{referrerPolicy:"no-referrer",credentials:"omit",signal:AbortSignal.timeout(10000)});
      if(!response.ok)throw Error();
      const data=await response.json();
      if(String(data.ruc)!==n || typeof data.razon_social!=="string" || !data.razon_social.trim())throw Error();
      if(ruc.value.trim()!==n)return;
      if(client.value!==oldName||address.value!==oldAddress){status.textContent="Cambiaste los datos. Vuelve a consultar.";return;}
      const name=data.razon_social.trim(),addr=typeof data.direccion==="string"&&data.direccion.trim()!=="-"?data.direccion.trim():"";
      if(((oldName&&oldName!==name)||(oldAddress&&oldAddress!==addr))&&!window.confirm("¿Reemplazar los datos del cliente por los de "+name+"?")){status.textContent=hint;return;}
      client.value=name;address.value=addr;
      const [tel,ref]=previousContact(n);
      const restored:string[]=[];
      last=[n,name,addr,"",""];
      if(!phone.value && tel){phone.value=last[3]=tel;restored.push("teléfono");}
      if(!reference.value && ref){reference.value=last[4]=ref;restored.push("referencia");}
      client.dispatchEvent(new Event("input",{bubbles:true}));
      status.textContent=["OpenRUC",data.estado,data.condicion,data.ubigeo && "Ubigeo "+data.ubigeo,data.as_of,restored.length?"Del historial local — "+restored.join(" y "):"",!phone.value?"Escribe el teléfono, OpenRUC no lo proporciona.":"",addr?"Revisa los datos antes de emitir.":"Completa la dirección."].filter(Boolean).join(" · ");
    }catch{if(ruc.value.trim()===n)status.textContent="No se pudo consultar. Verifica el RUC en SUNAT y completa los campos manualmente.";}
    finally{btn.disabled=false;}
  };
}
