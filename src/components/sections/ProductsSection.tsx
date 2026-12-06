import { Link } from 'react-router-dom'
import { products, productsSection } from '../../config/site'

export function ProductsSection() {
  return (
    <section id="products" className="scroll-mt-28 py-16 md:py-20" aria-labelledby="products-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{productsSection.eyebrow}</p>
      <h2 id="products-heading" className="font-display mt-2 text-4xl">
        Products
      </h2>
      <ul className="mt-10 space-y-10">
        {products.map((product) => (
          <li key={product.id} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-display text-2xl">{product.name}</h3>
              <p className="mt-2 max-w-xl text-sm text-muted">{product.summary}</p>
              {product.priceLabel ? (
                <p className="mt-2 font-mono text-[11px] uppercase tracking-widest">{product.priceLabel}</p>
              ) : null}
            </div>
            {product.external ?? product.href.startsWith('http') ? (
              <a
                href={product.href}
                target="_blank"
                rel="noreferrer"
                className="pixel-border inline-flex min-h-11 shrink-0 items-center justify-center bg-ink px-5 py-3 font-mono text-xs uppercase tracking-widest text-paper"
              >
                {product.ctaLabel}
              </a>
            ) : (
              <Link
                to={product.href}
                className="pixel-border inline-flex min-h-11 shrink-0 items-center justify-center bg-ink px-5 py-3 font-mono text-xs uppercase tracking-widest text-paper"
              >
                {product.ctaLabel}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}