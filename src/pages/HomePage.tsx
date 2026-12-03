import { CommunitySection } from '../components/sections/CommunitySection'
import { FooterSection } from '../components/sections/FooterSection'
import { HeroSection } from '../components/sections/HeroSection'
import { HireSection } from '../components/sections/HireSection'
import { ProductsSection } from '../components/sections/ProductsSection'
import { ProjectsSection } from '../components/sections/ProjectsSection'
import { SiteShell } from '../components/layout/SiteShell'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'

export function HomePage() {
  usePageMeta(seo.home)

  return (
    <SiteShell>
      <HeroSection />
      <ProjectsSection />
      <ProductsSection />
      <HireSection />
      <CommunitySection />
      <FooterSection />
    </SiteShell>
  )
}