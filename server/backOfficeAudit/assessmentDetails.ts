import { ASSESSMENT_URL } from './constants.js'

export function getAssessmentDetailsPayload() {
  return {
    name: 'BOTNIST Business Assessment',
    summary:
      'Confidential staff survey and role interviews, a ranked findings report for leadership, a readout with build order, and one working demo on your redacted paperwork.',
    steps: [
      'Short staff survey plus confidential conversations grouped by role.',
      'Ranked findings report with hours and cost framing, no names in the report.',
      'Leadership readout with what to build first and expected return before a bigger commitment.',
      'Working demo on redacted paperwork during the readout.',
    ],
    timeline: 'Typical engagement runs about two weeks from kickoff to readout.',
    bookingUrl: 'https://botnist.com/hire?interest=business-assessment',
    detailsUrl: ASSESSMENT_URL,
    note: 'Pricing and engagement terms are on botnist.com, not inside this plugin.',
    sampleReportUrl: 'https://botnist.com/report/sample',
  }
}