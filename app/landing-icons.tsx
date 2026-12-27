export function Icon({name}:{name:string}){const common={fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round' as const,strokeLinejoin:'round' as const};const paths:Record<string,React.ReactNode>={
 ledger:<><path {...common} d="M6 3h9l3 3v15H6z"/><path {...common} d="M15 3v4h4M9 11h6M9 15h6"/></>,
 chart:<><path {...common} d="M4 20V9M10 20V4M16 20v-7M22 20H2"/></>,
 growth:<><path {...common} d="m3 17 6-6 4 4 8-9"/><path {...common} d="M16 6h5v5"/></>,
 shield:<><path {...common} d="M12 3 4.5 6v5.5c0 4.7 3.1 7.8 7.5 9.5 4.4-1.7 7.5-4.8 7.5-9.5V6z"/><path {...common} d="m9 12 2 2 4-5"/></>,
 balance:<><path {...common} d="M12 3v18M5 6h14M7 6l-4 8h8zM17 6l-4 8h8z"/></>,
 people:<><path {...common} d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8M18 8a3 3 0 0 1 0 6M22 20v-2a4 4 0 0 0-3-3.7"/></>,
 briefcase:<><path {...common} d="M4 7h16v13H4zM9 7V4h6v3M4 12h16M10 12v2h4v-2"/></>,
 target:<><circle {...common} cx="12" cy="12" r="9"/><circle {...common} cx="12" cy="12" r="5"/><circle {...common} cx="12" cy="12" r="1"/></>,
 folder:<><path {...common} d="M3 6h7l2 2h9v11H3z"/></>,
 calculator:<><rect {...common} x="5" y="2" width="14" height="20" rx="2"/><path {...common} d="M8 6h8v4H8zM8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/></>,
 check:<><circle {...common} cx="12" cy="12" r="9"/><path {...common} d="m8 12 3 3 5-6"/></>,
 clock:<><circle {...common} cx="12" cy="12" r="9"/><path {...common} d="M12 7v5l3 2"/></>,
 star:<path {...common} d="m12 3 2.7 5.7 6.3.9-4.5 4.5 1 6.3-5.5-3-5.5 3 1-6.3L3 9.6l6.3-.9z"/>,
 pin:<><path {...common} d="M12 21s7-6 7-12A7 7 0 0 0 5 9c0 6 7 12 7 12Z"/><circle {...common} cx="12" cy="9" r="2.5"/></>,
 heart:<path {...common} d="M12 20 4.5 12.5a5 5 0 0 1 7.5-6.5 5 5 0 0 1 7.5 6.5Z"/>,
 building:<><path {...common} d="M4 21V5l8-3 8 3v16M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01M9 21v-5h6v5"/></>
};return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]||paths.ledger}</svg>}
