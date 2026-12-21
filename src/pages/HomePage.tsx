import { DollarMathsTeaserSection } from '../components/sections/DollarMathsTeaserSection'
import { FooterSection } from '../components/sections/FooterSection'
import { HeroSection } from '../components/sections/HeroSection'
import { HonestProofTeaserSection } from '../components/sections/HonestProofTeaserSection'
import { HowWeWorkSection } from '../components/sections/HowWeWorkSection'
import { HomeMethodSection } from '../components/sections/HomeMethodSection'
import { IndustryShowcaseSection } from '../components/sections/IndustryShowcaseSection'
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
      <HowWeWorkSection />
      <div
        className="mx-auto flex flex-1 flex-col max-w-[var(--max-content)] px-[var(--space-page)] pb-10 pt-10"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        <HomeMethodSection />
        <DollarMathsTeaserSection />
      </div>
      <IndustryShowcaseSection />
      <div
        className="mx-auto flex flex-1 flex-col max-w-[var(--max-content)] px-[var(--space-page)] pb-10"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        <div id="contact">
          <HireSection />
        </div>
        <div id="proof">
          <HonestProofTeaserSection />
        </div>
        <FaqSection />
        <FooterSection />
      </div>
    </SiteShell>
  )
}