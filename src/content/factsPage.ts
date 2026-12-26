import {
  GUARANTEE,
  businessAssessmentOfferName,
  primaryCta,
  publicPricingLabel,
  social,
} from '../config/site'

export const factsPageDateModified = '2026-12-22' as const

export type FactsQa = {
  question: string
  answer: string
}

export const factsPageContent = {
  eyebrow: 'Quick reference',
  title: 'BOTNIST facts and quick answers',
  intro:
    'Plain, quotable answers for ops leaders, controllers, and IT reviewers evaluating order-entry automation or a Business Assessment. Every statement below matches what we publish on botnist.com.',
  dateModified: factsPageDateModified,
  items: [
    {
      question: 'What does BOTNIST do?',
      answer:
        'BOTNIST helps US and Australia mid-market teams automate repeat paperwork without replacing the ERP. We focus on order entry, assessments of repeat work, and scoped custom builds after leadership sees ranked findings in dollars and hours.',
    },
    {
      question: 'Who does BOTNIST work with?',
      answer:
        'Roughly 40 to 400 employee manufacturers, distributors, logistics and freight firms, construction companies, and field-service operations with heavy order desk, CSR, AP, dispatch, or ERP retyping work.',
    },
    {
      question: 'Which ERPs does BOTNIST support for order entry?',
      answer:
        'We build human-reviewed intake for Sage (100, Intacct, X3), Epicor Kinetic and Prophet 21, Acumatica, NetSuite, QuickBooks Desktop and Online, ServiceTitan paired with accounting, and Global Shop Solutions. Your ERP stays the system of record.',
    },
    {
      question: 'How does BOTNIST order entry work without replacing our ERP?',
      answer:
        'Your ERP stays. The retyping goes. AI reads customer PO PDFs and email attachments, code maps fields to your sales order shape, and your team approves exceptions before approved orders write through your supported integration path.',
    },
    {
      question: `How much does the ${businessAssessmentOfferName} cost and what is the guarantee?`,
      answer: `${businessAssessmentOfferName} pricing is ${publicPricingLabel} USD by headcount. ${GUARANTEE}`,
    },
    {
      question: 'How does BOTNIST handle customer POs, data security, and IT approval?',
      answer:
        'We scope one bounded workflow with IT early: sandbox or integration access, least-privilege credentials, and redacted sample documents when needed. Customer POs stay in your intake channels; we log reads, edits, and approvers before ERP post. See the privacy page for retention and contact rights.',
    },
    {
      question: 'What is the typical engagement path?',
      answer:
        'Most teams start with Book a chat or the interactive sample order-entry workflow, then move to a Business Assessment when leadership wants ranked findings, a live demo on redacted paperwork, and build order before a larger commitment.',
    },
    {
      question: 'Can I see a sample automated order-entry workflow before booking?',
      answer:
        'Yes. The sample order-entry page walks through read, flag, and approve on mock paperwork in about a minute. The sample Business Assessment report shows how leadership receives ranked hours without names.',
    },
    {
      question: 'How do manufacturers, distributors, logistics, and construction firms use BOTNIST?',
      answer:
        'Manufacturers and distributors retype customer PO PDFs into Epicor, Sage, or NetSuite. Logistics teams intake dispatch paperwork. Construction and field-service shops reduce duplicate entry between operations and accounting tools. Industry landing pages and this facts list point to the same ERP guides.',
    },
    {
      question: 'How can we contact BOTNIST?',
      answer: `${primaryCta.label} at botnist.com/hire. Email ${social.email}. Instagram ${social.instagramHandle}. X ${social.xHandle}.`,
    },
  ] satisfies FactsQa[],
} as const

export function factsFaqsForSchema(): { question: string; answer: string }[] {
  return factsPageContent.items.map((item) => ({
    question: item.question,
    answer: item.answer,
  }))
}