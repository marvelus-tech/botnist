import { FooterSection, type FooterSectionProps } from '../sections/FooterSection'
import { SiteChromeWidth } from './SiteChromeWidth'

/** Full-width footer band; inner edges align with primary nav chrome. */
export function SiteFooter(props: FooterSectionProps) {
  return (
    <div className="mt-auto w-full">
      <SiteChromeWidth chrome="footer">
        <FooterSection {...props} />
      </SiteChromeWidth>
    </div>
  )
}