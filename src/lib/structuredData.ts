import { seo, site, social, staffAssessmentPage } from '../config/site'

const base = site.canonicalUrl

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: base,
    description: site.description,
    email: social.email,
    sameAs: [social.instagramUrl],
  }
}

export function webSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: base,
    description: seo.home.description,
  }
}

export function assessmentFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: staffAssessmentPage.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function assessmentServiceJsonLd() {
  const pageUrl = `${base}/assessment`
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Staff AI & automation assessment',
    url: pageUrl,
    description: seo.staffAssessment.description,
    provider: {
      '@type': 'Organization',
      name: site.name,
      url: base,
    },
    areaServed: {
      '@type': 'Place',
      name: 'Worldwide',
    },
    offers: {
      '@type': 'Offer',
      url: `${base}/hire?interest=staff-assessment`,
      priceCurrency: 'USD',
      priceSpecification: {
        '@type': 'PriceSpecification',
        minPrice: 1500,
        maxPrice: 6000,
        priceCurrency: 'USD',
      },
      description:
        'Typical engagement about two weeks. Free if we cannot find at least 10 hours per week of savings.',
    },
  }
}

export function webPageJsonLd(path: string, title: string, description: string) {
  const url = path === '/' ? base : `${base}${path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
    isPartOf: {
      '@type': 'WebSite',
      name: site.name,
      url: base,
    },
  }
}