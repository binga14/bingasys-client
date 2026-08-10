import { useState } from 'react'
import { ExternalLink, ShoppingBag, Store } from 'lucide-react'
import { apiRequest } from '../../api'
import { TextField } from '../TextField'
import { Banner, Button, Card, CardIcon, Spinner } from '../ui'
import { validateShopifyStore } from './shopifyDomain'

export function ShopifyPanel({ loading, saved, token }) {
  const [storeDomain, setStoreDomain] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const connected = Boolean(saved?.connected)

  const submit = async (event) => {
    event.preventDefault()
    setError('')

    const validationError = validateShopifyStore(storeDomain)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)

    try {
      const response = await apiRequest('/api/integrations/shopify/oauth/start', {
        method: 'POST',
        token,
        body: { store_domain: storeDomain },
      })
      window.location.assign(response.authorization_url)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card as="article" className="integration-panel">
      <div className="panel-heading">
        <CardIcon>
          <ShoppingBag size={22} />
        </CardIcon>
        <div>
          <h2>Shopify store</h2>
          <p>Allow Bingasys Core to read products, inventory, and order data.</p>
        </div>
      </div>

      <div className={connected ? 'connection-state connected' : 'connection-state'}>
        <span>{connected ? 'Connected' : loading ? 'Checking' : 'Not connected'}</span>
        {connected && <small>OAuth access enabled</small>}
      </div>

      {saved?.store_domain && (
        <p className="saved-value">
          <Store size={16} />
          {saved.store_domain}
        </p>
      )}

      <form className="integration-form" onSubmit={submit}>
        <TextField
          label="Shopify .myshopify.com store"
          onChange={setStoreDomain}
          placeholder="youvfashion.myshopify.com"
          value={storeDomain}
        />

        {error && (
          <Banner inline tone="error">
            {error}
          </Banner>
        )}

        <Button disabled={saving} type="submit">
          {saving ? <Spinner /> : <ExternalLink size={18} />}
          {connected ? 'Reconnect Shopify' : 'Connect Shopify'}
        </Button>
      </form>
    </Card>
  )
}
