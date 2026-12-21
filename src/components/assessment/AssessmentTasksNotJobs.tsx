import { Link } from 'react-router-dom'
import { staffAssessmentPage } from '../../config/site'
import { AssessmentSection } from './AssessmentSection'

export function AssessmentTasksNotJobs() {
  const { tasksNotJobs } = staffAssessmentPage

  return (
    <AssessmentSection ariaLabelledby="assessment-tasks-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">For your team</p>
      <h2 id="assessment-tasks-heading" className="font-display mt-2 max-w-2xl text-3xl text-balance">
        {tasksNotJobs.headline}
      </h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">{tasksNotJobs.intro}</p>
      <ul className="mt-8 max-w-2xl space-y-4">
        {tasksNotJobs.bullets.map((item) => (
          <li key={item} className="flex gap-3 leading-relaxed">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-2xl font-body text-lg font-medium">{tasksNotJobs.ownerNote}</p>
      <p className="mt-6 max-w-2xl text-muted">
        {tasksNotJobs.fieldNoteLink.leadIn}{' '}
        <Link
          to={tasksNotJobs.fieldNoteLink.href}
          className="text-ink underline decoration-1 underline-offset-4"
        >
          {tasksNotJobs.fieldNoteLink.label}
        </Link>{' '}
        Field Note.
      </p>
    </AssessmentSection>
  )
}