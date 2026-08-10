import { Eyebrow } from './ui'
import { MetaPanel } from './settings/MetaPanel'
import { ShopifyPanel } from './settings/ShopifyPanel'
import { StatusRail } from './settings/StatusRail'

export function AccountSettings({ loading, meta, onSaved, shopify, status, token }) {
  return (
    <>
      <div className="section-heading">
        <div>
          <Eyebrow>Account settings</Eyebrow>
          <h1>Connect the systems Bingasys needs to sell for you.</h1>
        </div>
        <StatusRail status={status} loading={loading} />
      </div>

      <section className="integration-grid">
        <ShopifyPanel loading={loading} saved={shopify} token={token} />
        <MetaPanel loading={loading} onSaved={onSaved} saved={meta} token={token} />
      </section>
    </>
  )
}
