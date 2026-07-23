// Reads the ?shopify=/?meta= flags our OAuth callbacks redirect back with.
export function readShopifyOAuthResult() {
  const params = new URLSearchParams(window.location.search)
  return {
    connected: params.get('shopify') === 'connected',
    error: params.get('shopify_error') || '',
    shop: params.get('shop') || '',
  }
}

export function readMetaOAuthResult() {
  const params = new URLSearchParams(window.location.search)
  return {
    authorized: params.get('meta') === 'authorized',
    error: params.get('meta_error') || '',
  }
}
