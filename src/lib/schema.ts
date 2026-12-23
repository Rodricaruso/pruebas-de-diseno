// @id estables del schema: los casos y las piezas apuntan al negocio con este mismo id.
export const idNegocio = (site?: URL) => `${site?.href}#negocio`;
export const idWeb = (site?: URL) => `${site?.href}#web`;
// Cada servicio vive en su página; el catálogo del negocio (Base.astro) apunta a ese mismo id.
export const idServicio = (slug: string, site?: URL) => `${new URL(`/servicios/${slug}`, site).href}#servicio`;
