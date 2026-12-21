import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/newsreader/400.css'
import '@fontsource/newsreader/500.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { RootLayout } from './components/layout/RootLayout'
import './index.css'
import { HomePage } from './pages/HomePage'
import { HireInquiryPage } from './pages/HireInquiryPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { FieldNotesArticlePage } from './pages/FieldNotesArticlePage'
import { FieldNotesIndexPage } from './pages/FieldNotesIndexPage'
import { ResultsPage } from './pages/ResultsPage'
import { SampleReportPage } from './pages/SampleReportPage'
import { DistributionVerticalPage } from './pages/DistributionVerticalPage'
import { IndustryLandingPage } from './pages/IndustryLandingPage'
import { OrderEntryHoursCalculatorPage } from './pages/OrderEntryHoursCalculatorPage'
import { OrderEntryPage } from './pages/OrderEntryPage'
import { OrderEntrySpokePage } from './pages/OrderEntrySpokePage'
import { SampleOrderEntryPage } from './pages/SampleOrderEntryPage'
import { StaffAssessmentPage } from './pages/StaffAssessmentPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { initAnalytics } from './lib/analytics'

initAnalytics()

const router = createBrowserRouter([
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
      { path: '/field-notes', element: <FieldNotesIndexPage /> },
      { path: '/field-notes/:slug', element: <FieldNotesArticlePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)