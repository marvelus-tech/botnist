import { products } from '../../config/site'
import { HalftoneDivider } from '../ui/HalftoneDivider'

export function ProductsSection() {
  return (
    <section id="products" className="scroll-mt-28 py-16" aria-labelledby="products-heading">
      <HalftoneDivider className="mb-10" />
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Shelf</p>
      <h2 id="products-heading" className="font-display mt-2 text-4xl">
        Products
      </h2>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {products.map((product) => (
          <li key={product.id} className="flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-display text-2xl">{product.name}</h3>
              <p className="mt-2 max-w-xl text-sm text-muted">{product.summary}</p>
              {product.priceLabel ? (
                <p className="mt-2 font-mono text-[11px] uppercase tracking-widest">{product.priceLabel}</p>
              ) : null}
            </div>
            <a
              href={product.href}
              target="_blank"
              rel="noreferrer"
              className="pixel-border inline-flex min-h-11 shrink-0 items-center justify-center bg-paper px-5 py-3 font-mono text-xs uppercase tracking-widest"
            >
              {product.ctaLabel}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}