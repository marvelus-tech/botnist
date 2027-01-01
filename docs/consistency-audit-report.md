# Consistency audit implementation report

Branch: `cursor/consistency-audit-234a`. Rules: remove/align/relink only; skipped #34 footer width and #35 imagery.

| Finding | Status | Notes |
| --- | --- | --- |
| Duplicate Book a chat on /order-entry | Fixed | Removed tertiary CTA; one Book a chat to `/hire`. |
| How we work duplicate Book a chat buttons | Fixed | Links only on Business Assessment card. |
| Field Notes Business Assessment → /hire | Fixed | CTA now `/assessment`. |
| Book a chat → mixed URLs with ?interest= | Fixed | `staffAssessmentBookHref` is `/hire`; markdown and agents JSON updated. |
| Footer squished off column | Skipped | In PR #34. |
| /hire message required vs optional | Fixed | Removed required + asterisk on message field. |
| Team paragraph missing spaces | Fixed | `honestScope` spacing around sample links. |
| Literal `**` in Acumatica/OCR/ServiceTitan | Fixed | Promoted `###`→`##` on three guides; existing bold parser applies. |
| Home industry cards black overlays | Fixed | Light card theme, softer gradient, photos visible. |
| Back-office-audit dark gold CTA | Fixed | Light panel; standard Book a chat button to `/hire`. |
| Services duplicates How we work CTAs | Fixed | Removed intro-chat card link and bottom button row. |
| Logistics/construction card Book a chat | Fixed | Non-book destinations and labels; removed duplicate Industries FAQ block. |
| Home industries mobile carousel | Fixed | Vertical grid on all breakpoints. |
| Industry card 01–06 prefixes | Fixed | Dropped index from card label. |
| Nav duplicate Industries | Fixed | Primary → `/#industries`; removed `#industries` from home section nav. |
| Sample page duplicate #book-chat form | Fixed | Form removed; top CTA → `/hire`. |
| Assessment closing CTA after FAQ | Fixed | Removed `AssessmentFinalCta`; footer border restored. |
| Industry hub duplicate ERP tables in body | Fixed | Removed duplicate ERP sections from manufacturing/distribution markdown. |
| Distribution internal outreach copy | Fixed | Removed ops-tone block and outreach sentence. |
| ERP guide closing **Next step** paragraphs | Fixed | Removed five duplicate closings; page buttons remain. |
| Spoke hub button + button order | Fixed | Dropped redundant hub button; Book a chat primary. |
| Manufacturing/distribution breadcrumbs | Fixed | Removed Order entry crumb. |
| /hire duplicate eyebrow | Fixed | Removed uppercase Book a chat line above h1. |
| /results duplicate logo-wall sentence | Fixed | Who-you-work-with uses brief variant. |
| Epicor login-only source | Fixed | Removed automated-data-entry URL from meta. |
| Hero/how-we-work full-bleed alignment | Skipped | Needs layout moves; risk of new wrappers. |
| Assessment duplicate deliverables sections | Skipped | Removing sections needs careful content diff. |
| Global heading scale unification | Skipped | Cross-template typography pass. |
| Mobile table column reflow | Skipped | Needs table component changes. |
| Sample PO table column widths | Skipped | Workflow UI component scope. |
| Breadcrumb pattern site-wide | Skipped | Would add crumbs or remove many back links. |
| Human approval wording harmonize | Partial | Not fully harmonized across privacy/hire/manufacturing. |
| Remove all process numerals site-wide | Partial | Results step numbers removed; many article lists remain. |
| Title case on ERP cards | Skipped | Card titles unchanged. |

Screenshots (after): `/opt/cursor/artifacts/consistency-after-*-{1440,390}.png`. Before: auditor shots at `/workspace/botnist/audit/shots/` (not in repo).