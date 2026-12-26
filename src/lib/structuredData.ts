import type { FieldNoteArticle } from '../content/fieldNotes'
import { fieldNoteArticles } from '../content/fieldNotes'
import type { OrderEntrySpoke } from '../content/orderEntrySpokes'
import { orderEntrySpokes } from '../content/orderEntrySpokes'
import {
  GUARANTEE,
  businessAssessmentOfferName,
  homeFaqs,
  orderEntryFaqs,
  publicPricingLabel,
  seo,
  site,
  social,
  staffAssessmentPage,
} from '../config/site'

const base = site.canonicalUrl

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: base,
    description: site.description,
    email: social.email,
    sameAs: [social.instagramUrl, social.xUrl],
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
    '@type': 'TechArticle',
    headline: spoke.title,
    description: spoke.seo.description,
    datePublished: spoke.publishedAt,
    dateModified: spoke.dateModified,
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
    name: businessAssessmentOfferName,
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
        priceCurrency: 'USD',
      },
      description: `Typical engagement about two weeks. ${publicPricingLabel} by headcount. ${GUARANTEE}`,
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
  const dateModified = article.dateModified ?? article.publishedAt
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.dek,
    datePublished: article.publishedAt,
    dateModified,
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

/** Four-step mock queue on /sample-order-entry (read, check, approve, post). */
export function sampleOrderEntryHowToJsonLd() {
  const url = `${base}${seo.sampleOrderEntry.path}`
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Review a customer purchase order before ERP post',
    description:
      'Mock workflow: a purchase order arrives, structured fields are read with match hints, the order desk edits exceptions, then approves before a simulated ERP post. Real delivery uses the same human-in-the-loop pattern.',
    url,
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Order arrives',
        text: 'A customer PO lands in the queue (email PDF in production). The sample shows timing and sender context only; no live ERP connection.',
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Details read',
        text: 'Extraction fills ship-to, lines, quantity, and price with confidence hints. Flagged fields stay visible for review instead of silent autopost.',
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Team reviews',
        text: 'An order desk user edits exceptions, checks price and SKU matches, and sends back or continues. This step is required before any post in BOTNIST delivery.',
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'Approved',
        text: 'After approval, the sample simulates five destinations (ERP draft order, CRM activity, customer folder, order log, and a confirmation email held in Outbox) with an audit run log. Production integrations write through your existing systems.',
      },
    ],
  }
}

export function faqPageJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.path === '/' ? base : `${base}${item.path}`,
    })),
  }
}

export function backOfficeAuditSoftwareJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'BOTNIST Back-Office Audit',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description: seo.backOfficeAudit.description,
    url: `${base}${seo.backOfficeAudit.path}`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    provider: {
      '@type': 'Organization',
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