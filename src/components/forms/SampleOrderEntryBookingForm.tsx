import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { hireForm } from '../../config/site'
import { trackEvent } from '../../lib/analytics'

const fieldClass =
  'mt-2 w-full border border-line bg-paper px-4 py-3 font-body text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const labelClass = 'block font-mono text-[11px] uppercase tracking-[0.2em] text-muted'

type SubmitState = 'idle' | 'sending' | 'success' | 'error'

export function SampleOrderEntryBookingForm() {
  const [searchParams] = useSearchParams()
  const [submitState, setSubmitState] = useState<SubmitState>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const actionReady = hireForm.actionUrl.trim().length > 0

  const tracking = useMemo(
    () => ({
      src: searchParams.get('src')?.trim() ?? '',
      batch: searchParams.get('batch')?.trim() ?? '',
    }),
    [searchParams],
  )

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!actionReady) return

    const form = e.currentTarget
    const body = new FormData(form)
    setSubmitState('sending')
    setErrorMessage('')

    try {
      const res = await fetch(hireForm.actionUrl, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(data?.error ?? `Submission failed (${res.status})`)
      }
      setSubmitState('success')
      trackEvent('form_submit', {
        src: tracking.src,
        batch: tracking.batch,
        formType: 'sample-order-entry',
      })
      form.reset()
    } catch (err) {
      setSubmitState('error')
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  if (submitState === 'success') {
    return (
      <div
        className="mt-10 border border-line bg-paper p-6 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <p className="font-display text-2xl">Thanks, we got your message</p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          We will reply by email to set up a short chat about your paperwork and systems. No automated report and no
          promises about savings from this form.
        </p>
      </div>
    )
  }

  return (
    <form className="mt-10 max-w-xl space-y-6" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="formType" value="sample-order-entry" />
      <input type="hidden" name="_subject" value="BOTNIST sample order entry: book a chat" />
      <input type="hidden" name="src" value={tracking.src} />
      <input type="hidden" name="batch" value={tracking.batch} />

      <div>
        <label className={labelClass} htmlFor="soe-name">
          Name <span className="text-ink">*</span>
        </label>
        <input
          id="soe-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          className={fieldClass}
          disabled={submitState === 'sending'}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="soe-email">
          Work email <span className="text-ink">*</span>
        </label>
        <input
          id="soe-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={fieldClass}
          disabled={submitState === 'sending'}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="soe-company">
          Company <span className="text-ink">*</span>
        </label>
        <input
          id="soe-company"
          name="company"
          type="text"
          required
          autoComplete="organization"
          className={fieldClass}
          disabled={submitState === 'sending'}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="soe-phone">
          Phone <span className="text-muted">(optional)</span>
        </label>
        <input
          id="soe-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          className={fieldClass}
          disabled={submitState === 'sending'}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="soe-paperwork">
          What paperwork takes the most time? <span className="text-muted">(optional)</span>
        </label>
        <textarea
          id="soe-paperwork"
          name="paperworkPain"
          rows={4}
          className={fieldClass}
          disabled={submitState === 'sending'}
        />
      </div>

      <div>
        <button
          type="submit"
          disabled={!actionReady || submitState === 'sending'}
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitState === 'sending' ? 'Sending…' : 'Book a free chat'}
        </button>
        {submitState === 'error' && (
          <p className="mt-3 text-sm text-ink" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </form>
  )
}