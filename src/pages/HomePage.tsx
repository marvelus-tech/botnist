import { DollarMathsTeaserSection } from '../components/sections/DollarMathsTeaserSection'
import { SiteFooter } from '../components/layout/SiteFooter'
import { HeroSection } from '../components/sections/HeroSection'
import { HonestProofTeaserSection } from '../components/sections/HonestProofTeaserSection'
import { HowWeWorkSection } from '../components/sections/HowWeWorkSection'
import { HomeMethodSection } from '../components/sections/HomeMethodSection'
import { IndustryContextFaqSection } from '../components/sections/IndustryContextFaqSection'
import { IndustryShowcaseSection } from '../components/sections/IndustryShowcaseSection'
import { ErpFitSection, WhoYouWorkWithSection } from '../components/sections/TrustContentBlocks'
import { FaqSection } from '../components/sections/FaqSection'
import { HireSection } from '../components/sections/HireSection'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { homeFaqJsonLd, organizationJsonLd, webSiteJsonLd } from '../lib/structuredData'

export function HomePage() {
  usePageMeta(seo.home)

  return (
    <SiteShell layout="home">
      <JsonLd data={[organizationJsonLd(), webSiteJsonLd(), homeFaqJsonLd()]} />
      <HeroSection />
      <div
        className="mx-auto flex w-full flex-1 flex-col max-w-[var(--max-content)] px-[var(--space-page)] pb-10 pt-10"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        <HowWeWorkSection />
        <HomeMethodSection />
        <ErpFitSection />
        <DollarMathsTeaserSection />
      </div>
      <IndustryShowcaseSection />
      <IndustryContextFaqSection />
      <div
        className="mx-auto flex w-full flex-1 flex-col max-w-[var(--max-content)] px-[var(--space-page)] pb-10"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        <div id="contact">
          <HireSection />
        </div>
        <div id="proof">
          <HonestProofTeaserSection />
          <WhoYouWorkWithSection tone="default" variant="brief" />
        </div>
        <FaqSection />
      </div>
      <SiteFooter />
    </SiteShell>
  )
}