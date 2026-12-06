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
import { StaffAssessmentPage } from './pages/StaffAssessmentPage'

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/assessment', element: <StaffAssessmentPage /> },
      { path: '/hire', element: <HireInquiryPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      { path: '/field-notes', element: <FieldNotesIndexPage /> },
      { path: '/field-notes/:slug', element: <FieldNotesArticlePage /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)