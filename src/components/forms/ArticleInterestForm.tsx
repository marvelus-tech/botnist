import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { hireForm } from '../../config/site'

const fieldClass =
  'mt-2 w-full border border-line bg-paper px-4 py-3 font-body text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

const labelClass = 'block font-mono text-[11px] uppercase tracking-[0.2em] text-muted'

type ArticleInterestFormProps = {
  articleSlug: string
}

export function ArticleInterestForm({ articleSlug }: ArticleInterestFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const actionReady = hireForm.actionUrl.trim().length > 0

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (!actionReady) {
      e.preventDefault()
      return
    }
    setSubmitted(true)
  }

  return (
    <section
      className="mt-16 border-t border-line pt-12"
      aria-labelledby="article-interest-heading"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Next step</p>
      <h2 id="article-interest-heading" className="font-display mt-3 text-3xl text-balance">
        Want us to build the eval loop with you?
      </h2>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        Tell us what you are shipping. We will reply with how we would set up cases, scoring, and release gates for
        your agent.
      </p>

      <form
        className="mt-8 max-w-xl space-y-6"
        action={actionReady ? hireForm.actionUrl : undefined}
        method={hireForm.method}
        onSubmit={onSubmit}
      >
        <input type="hidden" name="formType" value="article-interest" />
        <input type="hidden" name="interest" value="agent-evals-program" />
        <input type="hidden" name="articleSlug" value={articleSlug} />
        <input type="hidden" name="_subject" value="BOTNIST Field Notes: agent evals interest" />

        <div>
          <label className={labelClass} htmlFor="article-interest-name">
            Name <span className="text-ink">*</span>
          </label>
          <input
            id="article-interest-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="article-interest-email">
            Email <span className="text-ink">*</span>
          </label>
          <input
            id="article-interest-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="article-interest-company">
            Company / role
          </label>
          <input
            id="article-interest-company"
            name="company"
            type="text"
            autoComplete="organization"
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="article-interest-building">
            What are you building? <span className="text-ink">*</span>
          </label>
          <textarea
            id="article-interest-building"
            name="building"
            required
            rows={4}
            className={fieldClass}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={!actionReady}
            className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send interest
          </button>
          {submitted && actionReady && (
            <p className="mt-3 text-sm text-muted" role="status">
              Sending… you may be redirected to Formspree’s confirmation page.
            </p>
          )}
        </div>
      </form>

      <p className="mt-6 text-sm text-muted">
        Prefer the full project form?{' '}
        <Link
          to="/hire?interest=agent-evals-program"
          className="font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
        >
          Open hire inquiry
        </Link>
      </p>
    </section>
  )
}