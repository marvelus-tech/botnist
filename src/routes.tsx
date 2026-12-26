import type { RouteObject } from 'react-router-dom'
import { RootLayout } from './components/layout/RootLayout'
import { DistributionVerticalPage } from './pages/DistributionVerticalPage'
import { FieldNotesArticlePage } from './pages/FieldNotesArticlePage'
import { FieldNotesIndexPage } from './pages/FieldNotesIndexPage'
import { HireInquiryPage } from './pages/HireInquiryPage'
import { HomePage } from './pages/HomePage'
import { IndustryLandingPage } from './pages/IndustryLandingPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OrderEntryHoursCalculatorPage } from './pages/OrderEntryHoursCalculatorPage'
import { OrderEntryPage } from './pages/OrderEntryPage'
import { OrderEntrySpokePage } from './pages/OrderEntrySpokePage'
import { BackOfficeAuditPage } from './pages/BackOfficeAuditPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { TermsPage } from './pages/TermsPage'
import { ResultsPage } from './pages/ResultsPage'
import { SampleOrderEntryPage } from './pages/SampleOrderEntryPage'
import { SampleReportPage } from './pages/SampleReportPage'
import { StaffAssessmentPage } from './pages/StaffAssessmentPage'
import { FactsPage } from './pages/FactsPage'

export const appRoutes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/assessment', element: <StaffAssessmentPage /> },
      { path: '/results', element: <ResultsPage /> },
      { path: '/report/sample', element: <SampleReportPage /> },
      { path: '/order-entry', element: <OrderEntryPage /> },
      { path: '/order-entry/hours-calculator', element: <OrderEntryHoursCalculatorPage /> },
      { path: '/order-entry/:erpSlug', element: <OrderEntrySpokePage /> },
      { path: '/manufacturing', element: <IndustryLandingPage /> },
      { path: '/distribution', element: <IndustryLandingPage /> },
      { path: '/distribution/food', element: <DistributionVerticalPage /> },
      { path: '/distribution/parts', element: <DistributionVerticalPage /> },
      { path: '/sample-order-entry', element: <SampleOrderEntryPage /> },
      { path: '/hire', element: <HireInquiryPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '/back-office-audit', element: <BackOfficeAuditPage /> },
      { path: '/facts', element: <FactsPage /> },
      { path: '/field-notes', element: <FieldNotesIndexPage /> },
      { path: '/field-notes/:slug', element: <FieldNotesArticlePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]