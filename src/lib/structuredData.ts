import type { FieldNoteArticle } from '../content/fieldNotes'
import { fieldNoteArticles } from '../content/fieldNotes'
import type { OrderEntrySpoke } from '../content/orderEntrySpokes'
import { orderEntrySpokes } from '../content/orderEntrySpokes'
import { homeFaqs, orderEntryFaqs, seo, site, social, staffAssessmentPage } from '../config/site'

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

export function homeFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homeFaqs.items.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function orderEntryFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: orderEntryFaqs.items.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function orderEntryHubCollectionJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: seo.orderEntry.title,
    description: seo.orderEntry.description,
    url: `${base}${seo.orderEntry.path}`,
    isPartOf: {
      '@type': 'WebSite',
      name: site.name,
      url: base,
    },
    hasPart: orderEntrySpokes.map((spoke) => ({
      '@type': 'Article',
      name: spoke.title,
      url: `${base}${spoke.seo.path}`,
    })),
  }
}

export function orderEntrySpokeArticleJsonLd(spoke: OrderEntrySpoke) {
  const url = `${base}${spoke.seo.path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: spoke.title,
    description: spoke.seo.description,
    url,
    author: {
      '@type': 'Organization',
      name: site.name,
      url: base,
    },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: base,
    },
    isPartOf: {
      '@type': 'WebSite',
      name: site.name,
      url: base,
    },
  }
}

export function orderEntrySpokeFaqJsonLd(spoke: OrderEntrySpoke) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: spoke.faqForSchema.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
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

export function fieldNotesHubJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: seo.fieldNotes.title,
    description: seo.fieldNotes.description,
    url: `${base}${seo.fieldNotes.path}`,
    isPartOf: {
      '@type': 'WebSite',
      name: site.name,
      url: base,
    },
    hasPart: fieldNoteArticles.map((article) => ({
      '@type': 'Article',
      name: article.title,
      url: `${base}${article.seo.path}`,
    })),
  }
}

export function fieldNoteArticleJsonLd(article: FieldNoteArticle) {
  const url = `${base}${article.seo.path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.dek,
    datePublished: article.publishedAt,
    url,
    author: {
      '@type': 'Organization',
      name: site.name,
      url: base,
    },
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: base,
    },
    isPartOf: {
      '@type': 'WebSite',
      name: site.name,
      url: base,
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