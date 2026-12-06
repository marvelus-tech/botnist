import { CommunitySection } from '../components/sections/CommunitySection'
import { FooterSection } from '../components/sections/FooterSection'
import { HeroSection } from '../components/sections/HeroSection'
import { HomeAssessmentStrip } from '../components/sections/HomeAssessmentStrip'
import { HireSection } from '../components/sections/HireSection'
import { ProductsSection } from '../components/sections/ProductsSection'
import { ProjectsSection } from '../components/sections/ProjectsSection'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { organizationJsonLd, webSiteJsonLd } from '../lib/structuredData'

export function HomePage() {
  usePageMeta(seo.home)

  return (
    <SiteShell>
      <JsonLd data={[organizationJsonLd(), webSiteJsonLd()]} />
      <HeroSection />
      <HomeAssessmentStrip />
      <ProjectsSection />
      <ProductsSection />
      <HireSection />
      <CommunitySection />
      <FooterSection />
    </SiteShell>
  )
}