// Keep this registered origin active until every provider has approved the replacement.
export const integrationOrigin = 'https://sociable-pixel-port-flow.base44.app';
export const callbackFor = (id,origin=integrationOrigin) => `${origin}/api/${id === 'linkedin' ? 'public-routes/' : ''}oauth/${id}/callback`;