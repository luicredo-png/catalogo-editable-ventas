const marks = {
  restaurantes: { style: "mesa", drawing: "M3 16h18M5 15a7 7 0 0 1 14 0M12 6V4M10 4h4M4 19h16" },
  "detalles-romanticos": { style: "amor", drawing: "M12 8C9 2 3 4 3 9c0 4 5 7 9 11 4-4 9-7 9-11 0-5-6-7-9-1Z" },
  mujer: { style: "lume", drawing: "M5 6h5M7.5 6v12h10v-4M14 9l2-5 2 5 4 2-4 2-2 5-2-5" },
  "zapatos-mujer": { style: "luna", drawing: "M16 3a9 9 0 1 0 5 14 8 8 0 0 1-5-14ZM19 4v6M16 7h6" },
  perfumeria: { style: "eclat", drawing: "M9 3h6v4H9zM8 7h8l3 3v9H5v-9l3-3ZM8 13h8M10 16h4" },
  postres: { style: "dulce", drawing: "M4 13h16l-2 7H6l-2-7Zm1 0c0-3 3-4 5-5 1-1 2-2 2-4 3 2 7 4 7 9M9 16v2m6-2v2" },
  accesorios: { style: "detalle", drawing: "M12 3 21 9l-9 12L3 9l9-6ZM3 9h18M8 9l4 12 4-12" },
  "comida-rapida": { style: "crunch", drawing: "M13 2 4 13h7l-1 9 10-12h-7l1-8Z" },
} as const;

export function DemoBrand({ slug, name }: { slug: string; name: string }) {
  const mark = marks[slug as keyof typeof marks];
  if (!mark) return <b>{name}</b>;
  return (
    <span className={`demo-brand demo-brand-${mark.style}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={mark.drawing} />
      </svg>
      <b>{name}</b>
    </span>
  );
}
