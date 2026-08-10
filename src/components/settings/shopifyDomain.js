// Client-side check so an obviously wrong domain fails before a round trip to
// Shopify's OAuth screen.
export function validateShopifyStore(value) {
  const shop = value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '')

  if (!shop) {
    return 'Enter your Shopify store domain'
  }

  if (shop.includes('.') && !shop.endsWith('.myshopify.com')) {
    return 'Use your .myshopify.com store domain or store handle, not the storefront domain'
  }

  if (!/^[a-z0-9][a-z0-9-]*(\.myshopify\.com)?$/.test(shop)) {
    return 'Enter a valid Shopify store domain'
  }

  return ''
}
