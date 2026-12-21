import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { hireForm, hireInterestAliases, hireServiceInterestOptions } from '../../config/site'

const fieldClass = 'input-field mt-2 placeholder:text-muted'

const labelClass = 'block font-mono text-[11px] uppercase tracking-[0.2em] text-muted'

const VALID_INTEREST_VALUES = new Set(
  hireServiceInterestOptions.map((opt) => opt.value).filter((v): v is string => v.length > 0),
)

export function HireInquiryForm() {
  const [searchParams] = useSearchParams()
  const [submitted, setSubmitted] = useState(false)
  const actionReady = hireForm.actionUrl.trim().length > 0

  const defaultServiceInterest = useMemo(() => {
    const raw = searchParams.get('interest')?.trim() ?? ''
    const interest = hireInterestAliases[raw] ?? raw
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
      className="mt-10 space-y-6"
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
          Work email <span className="text-ink">*</span>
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
          Company <span className="text-ink">*</span>
        </label>
        <input id="hire-company" name="company" type="text" required autoComplete="organization" className={fieldClass} />
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-erp">
          ERP or main system <span className="text-ink">*</span>
        </label>
        <input
          id="hire-erp"
          name="stackNotes"
          type="text"
          required
          className={fieldClass}
          placeholder="e.g. Sage 100, Epicor Kinetic, NetSuite, QuickBooks, ServiceTitan"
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
          {hireServiceInterestOptions.map((opt) => (
            <option key={opt.value || 'empty'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="hire-need">
          Message or notes <span className="text-ink">*</span>
        </label>
        <textarea
          id="hire-need"
          name="need"
          required
          rows={3}
          className={fieldClass}
          placeholder="Order volume, paperwork pain, or timing (optional detail)"
        />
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