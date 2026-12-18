import { AssessmentChips } from '../components/assessment/AssessmentChips'
import { AssessmentDollarMaths } from '../components/assessment/AssessmentDollarMaths'
import { AssessmentIndustryFit } from '../components/assessment/AssessmentIndustryFit'
import { AssessmentSampleReportCta } from '../components/assessment/AssessmentSampleReportCta'
import { AssessmentFaqs } from '../components/assessment/AssessmentFaqs'
import { AssessmentFinalCta } from '../components/assessment/AssessmentFinalCta'
import { AssessmentHero } from '../components/assessment/AssessmentHero'
import { AssessmentPricing } from '../components/assessment/AssessmentPricing'
import { AssessmentProblemMethod } from '../components/assessment/AssessmentProblemMethod'
import { AssessmentTimeReclaimDiagram } from '../components/assessment/AssessmentTimeReclaimDiagram'
import { AssessmentSplitFeatures } from '../components/assessment/AssessmentSplitFeatures'
import { AssessmentStats } from '../components/assessment/AssessmentStats'
import { AssessmentTasksNotJobs } from '../components/assessment/AssessmentTasksNotJobs'
import { AssessmentTrustBand } from '../components/assessment/AssessmentTrustBand'
import { AssessmentValueIntro } from '../components/assessment/AssessmentValueIntro'
import { AssessmentWideBand } from '../components/assessment/AssessmentWideBand'
import { SiteShell } from '../components/layout/SiteShell'
import { FooterSection } from '../components/sections/FooterSection'
import { JsonLd } from '../components/seo/JsonLd'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { assessmentFaqJsonLd, assessmentServiceJsonLd } from '../lib/structuredData'

export function StaffAssessmentPage() {
  usePageMeta(seo.staffAssessment)

  return (
    <SiteShell layout="marketing">
      <JsonLd data={[assessmentFaqJsonLd(), assessmentServiceJsonLd()]} />
      <AssessmentHero />
      <AssessmentChips />
      <AssessmentProblemMethod />
      <AssessmentTimeReclaimDiagram />
      <AssessmentValueIntro />
      <AssessmentSplitFeatures />
      <AssessmentTasksNotJobs />
      <AssessmentDollarMaths />
      <AssessmentIndustryFit />
      <AssessmentWideBand />
      <AssessmentSampleReportCta />
      <AssessmentPricing />
      <AssessmentFaqs />
      <AssessmentStats />
      <AssessmentTrustBand />
      <AssessmentFinalCta />
      <div className="mt-auto mx-auto max-w-[var(--max-content)] px-[var(--space-page)]">
        <FooterSection showTopBorder={false} />
      </div>
    </SiteShell>
  )
}