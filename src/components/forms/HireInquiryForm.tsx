import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  hireForm,
  hireQualifiers,
  hireServiceInterestOptions,
  supplementalHireInterestOptions,
} from '../../config/site'

/** Formspree fields: teamSize, automationMaturity, qualifierTopic for inbox filtering. */

const BUDGET_OPTIONS = [
  { value: '', label: 'Select a range' },
  { value: 'under-5k', label: 'Under $5k' },
  { value: '5-15k', label: '$5k to $15k' },
  { value: '15-50k', label: '$15k to $50k' },
  { value: '50k-plus', label: '$50k+' },
  { value: 'unsure', label: 'Not sure yet' },
] as const

const fieldClass =
  'mt-2 w-full border border-line bg-paper px-4 py-3 font-body text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const labelClass = 'block font-mono text-[11px] uppercase tracking-[0.2em] text-muted'

const HIRE_INTEREST_OPTIONS = [
  ...hireServiceInterestOptions,
  ...supplementalHireInterestOptions,
] as const

const VALID_INTEREST_VALUES = new Set(
  HIRE_INTEREST_OPTIONS.map((opt) => opt.value).filter((v): v is string => v.length > 0),
)

export function HireInquiryForm() {
  const [searchParams] = useSearchParams()
  const [submitted, setSubmitted] = useState(false)
  const actionReady = hireForm.actionUrl.trim().length > 0

  const defaultServiceInterest = useMemo(() => {
    const interest = searchParams.get('interest')?.trim() ?? ''
    return VALID_INTEREST_VALUES.has(interest) ? interest : ''
  }, [searchParams])

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (!actionReady) {
      e.preventDefault()
      return
    }
    setSubmitted(true)
  }

  return (
    <form
      className="mt-10 space-y-8"
      action={actionReady ? hireForm.actionUrl : undefined}
      method={hireForm.method}
      onSubmit={onSubmit}
    >
      <input type="hidden" name="formType" value="hire" />
      <input type="hidden" name="_subject" value="BOTNIST hire inquiry" />
      <div>
        <label className={labelClass} htmlFor="hire-name">
          Name <span className="text-ink">*</span>
        </label>
        <input
          id="hire-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          className={fieldClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-email">
          Email <span className="text-ink">*</span>
        </label>
        <input
          id="hire-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={fieldClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-company">
          Company / role
        </label>
        <input id="hire-company" name="company" type="text" autoComplete="organization" className={fieldClass} />
      </div>

      <fieldset>
        <legend className={labelClass}>{hireQualifiers.teamSize.legend}</legend>
        <div className="mt-3 space-y-2">
          {hireQualifiers.teamSize.options.map((opt) => (
            <label key={opt.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="radio"
                name={hireQualifiers.teamSize.name}
                value={opt.value}
                className="size-4 border-line text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={labelClass}>{hireQualifiers.automationMaturity.legend}</legend>
        <div className="mt-3 space-y-2">
          {hireQualifiers.automationMaturity.options.map((opt) => (
            <label key={opt.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="radio"
                name={hireQualifiers.automationMaturity.name}
                value={opt.value}
                className="size-4 border-line text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className={labelClass} htmlFor="hire-qualifier-topic">
          {hireQualifiers.topic.label}
        </label>
        <input
          id="hire-qualifier-topic"
          name={hireQualifiers.topic.name}
          type="text"
          className={fieldClass}
          placeholder={hireQualifiers.topic.placeholder}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-service-interest">
          Service of interest
        </label>
        <select
          id="hire-service-interest"
          name="serviceInterest"
          className={fieldClass}
          defaultValue={defaultServiceInterest}
        >
          {HIRE_INTEREST_OPTIONS.map((opt) => (
            <option key={opt.value || 'empty'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-need">
          What are you looking for? <span className="text-ink">*</span>
        </label>
        <textarea id="hire-need" name="need" required rows={4} className={fieldClass} />
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-stack">
          Project type or stack notes
        </label>
        <textarea id="hire-stack" name="stackNotes" rows={3} className={fieldClass} />
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-budget">
          Budget range
        </label>
        <select id="hire-budget" name="budget" className={fieldClass} defaultValue="">
          {BUDGET_OPTIONS.map((opt) => (
            <option key={opt.value || 'empty'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-timeline">
          Target start or deadline
        </label>
        <input id="hire-timeline" name="timeline" type="text" className={fieldClass} placeholder="e.g. March 2026" />
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-notes">
          Anything else
        </label>
        <textarea id="hire-notes" name="notes" rows={3} className={fieldClass} />
      </div>

      <div>
        <button
          type="submit"
          disabled={!actionReady}
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send inquiry
        </button>
        {submitted && actionReady && (
          <p className="mt-3 text-sm text-muted" role="status">
            Sending… you may be redirected to Formspree’s confirmation page.
          </p>
        )}
      </div>
    </form>
  )
}