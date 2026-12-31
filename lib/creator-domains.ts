export const CATALOG_DOMAIN = 'xn--micatlogo-41a.shop';
export const WEBSITE_DOMAIN = 'sitioweb.shop';
export const CATALOG_CREATOR = `creador.${CATALOG_DOMAIN}`;
export const HARDWARE_GUIDE_HOST = `guiaferretera.${WEBSITE_DOMAIN}`;
export const WEBSITE_CREATOR = `creador.${WEBSITE_DOMAIN}`;

export function siteTenantFromHost(host: string) {
  const match = host.toLowerCase().match(/^([a-z0-9][a-z0-9-]{1,43}[a-z0-9])\.sitioweb\.shop$/);
  return match && !['www', 'creador'].includes(match[1]) ? match[1] : '';
}

// El Martillazo is a catalog already published under the website domain.
export function isWebsiteCatalog(host: string) {
  return host === `elmartillazo.${WEBSITE_DOMAIN}`;
}

export function tenantOwnerForHost(host: string, slug: string) {
  const website = siteTenantFromHost(host) && !isWebsiteCatalog(host);
  return `${website ? 'site-tenant' : 'tenant'}:${slug}`;
}
