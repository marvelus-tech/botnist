import { Link } from 'react-router-dom'
import type { OrderEntrySpoke } from '../../content/orderEntrySpokes'

type OrderEntrySpokeCardProps = {
  spoke: OrderEntrySpoke
}

export function OrderEntrySpokeCard({ spoke }: OrderEntrySpokeCardProps) {
  return (
    <article className="border border-line bg-paper p-6 md:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">{spoke.erp}</p>
      <h2 className="font-display mt-3 text-2xl text-balance">
        <Link to={spoke.path} className="hover:underline">
          {spoke.title}
        </Link>
      </h2>
      <p className="mt-3 leading-relaxed text-muted">{spoke.dek}</p>
      <Link
        to={spoke.path}
        className="mt-6 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
      >
        Read guide
      </Link>
    </article>
  )
}