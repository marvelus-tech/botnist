type JsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[]
}

/** Renders schema.org JSON-LD for crawlers and LLM citation extractors. */
export function JsonLd({ data }: JsonLdProps) {
  const graphs = Array.isArray(data) ? data : [data]
  return (
    <>
      {graphs.map((item, index) => (
        <script
          key={String(item['@type'] ?? index)}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </>
  )
}