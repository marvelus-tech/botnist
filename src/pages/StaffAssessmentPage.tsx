import { AssessmentChips } from '../components/assessment/AssessmentChips'
import { AssessmentFinalCta } from '../components/assessment/AssessmentFinalCta'
import { AssessmentHero } from '../components/assessment/AssessmentHero'
import { AssessmentOutcomeQuote } from '../components/assessment/AssessmentOutcomeQuote'
import { AssessmentScenarioCards } from '../components/assessment/AssessmentScenarioCards'
import { AssessmentSplitFeatures } from '../components/assessment/AssessmentSplitFeatures'
import { AssessmentStats } from '../components/assessment/AssessmentStats'
import { AssessmentTrustBand } from '../components/assessment/AssessmentTrustBand'
import { AssessmentValueIntro } from '../components/assessment/AssessmentValueIntro'
import { AssessmentVisual } from '../components/assessment/AssessmentVisual'
import { AssessmentWideBand } from '../components/assessment/AssessmentWideBand'
import { SiteShell } from '../components/layout/SiteShell'
import { FooterSection } from '../components/sections/FooterSection'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'

export function StaffAssessmentPage() {
  usePageMeta(seo.staffAssessment)

  return (
    <SiteShell layout="marketing">
      <AssessmentHero />
      <AssessmentChips />
      <AssessmentValueIntro />
      <AssessmentVisual />
      <AssessmentOutcomeQuote />
      <AssessmentWideBand />
      <AssessmentSplitFeatures />
      <AssessmentStats />
      <AssessmentTrustBand />
      <AssessmentScenarioCards />
      <AssessmentFinalCta />
      <div className="mx-auto max-w-[var(--max-content)] px-[var(--space-page)]">
        <FooterSection />
      </div>
    </SiteShell>
  )
}