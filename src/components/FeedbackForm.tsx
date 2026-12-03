import { useRef, useState, type FormEvent } from 'react'
import { CONFIG_ERROR, supabase } from '../lib/supabase'
import { COMMENT_MAX, CONSENT_TEXT, COUNTRY_CODES, NAME_MAX, OTHER_CODE } from '../lib/constants'
import { validate, type FieldErrors, type FormValues } from '../lib/validation'
import { StarRating } from './StarRating'

type Status = 'idle' | 'sending' | 'duplicate' | 'failed' | 'rejected' | 'done'

const EMPTY: FormValues = { rating: 0, name: '', countryCode: '91', mobile: '', comment: '', consent: false }

type Props = { onSubmitted: () => void }

export function FeedbackForm({ onSubmitted }: Props) {
  const [values, setValues] = useState<FormValues>(EMPTY)
  const [codeChoice, setCodeChoice] = useState('91')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const sendingRef = useRef(false) // blocks a double tap before React re-renders the disabled button

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    // Clear a field's error as soon as they change it; re-checked on submit.
    if (errors[key as keyof FieldErrors]) setErrors((e) => ({ ...e, [key]: undefined }))
    if (status === 'duplicate' && key === 'mobile') setStatus('idle')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (sendingRef.current) return

    const { errors: found, mobile } = validate(values)
    setErrors(found)
    const firstBad = Object.keys(found)[0]
    if (firstBad) {
      document.getElementById(`field-${firstBad}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (!supabase) {
      setStatus('failed')
      return
    }

    sendingRef.current = true
    setStatus('sending')
    try {
      // No .select() afterwards: the public key may insert but never read the table back.
      const { error } = await supabase.from('feedback').insert({
        rating: values.rating,
        name: values.name.trim(),
        mobile,
        comment: values.comment.trim(),
        consent: values.consent,
      })

      if (!error) {
        setStatus('done')
        onSubmitted()
        requestAnimationFrame(() =>
          document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        )
      } else if (error.code === '23505') {
        setStatus('duplicate')
      } else if (error.code === '23514' || error.code === '23502') {
        setStatus('rejected') // a database check caught something the page let through
      } else {
        setStatus('failed') // network or server problem: keep everything they typed
      }
    } catch {
      setStatus('failed')
    } finally {
      sendingRef.current = false
    }
  }

  if (status === 'done') {
    return (
      <section className="card thanks" aria-live="polite">
        <div className="thanks-mark" aria-hidden="true">✓</div>
        <h2>Thank you{values.name.trim() ? `, ${values.name.trim().split(/\s+/)[0]}` : ''}!</h2>
        <p>Your feedback has been received. See how everyone rated the course below.</p>
      </section>
    )
  }

  const sending = status === 'sending'
  const commentLen = values.comment.trim().length

  return (
    <form className="card" onSubmit={handleSubmit} noValidate aria-busy={sending}>
      <h2 className="card-title">Rate the course</h2>
      <p className="card-sub">Takes under a minute. Fields marked * are required.</p>

      <div id="field-rating">
        <StarRating value={values.rating} onChange={(n) => set('rating', n)} error={errors.rating} disabled={sending} />
      </div>

      <div className="field" id="field-name">
        <label className="label" htmlFor="name">
          Your name <span className="req">*</span>
        </label>
        <input
          id="name"
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX}
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          disabled={sending}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name && <p id="name-error" className="error" role="alert">{errors.name}</p>}
      </div>

      <div className="field" id="field-mobile">
        <label className="label" htmlFor="mobile">
          Mobile number <span className="req">*</span>
        </label>
        <div className="phone">
          <select
            aria-label="Country code"
            value={codeChoice}
            onChange={(e) => {
              setCodeChoice(e.target.value)
              set('countryCode', e.target.value === OTHER_CODE ? '' : e.target.value)
            }}
            disabled={sending}
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
            <option value={OTHER_CODE}>Other</option>
          </select>
          {codeChoice === OTHER_CODE && (
            <input
              className="code-input"
              aria-label="Country code digits"
              inputMode="numeric"
              placeholder="+code"
              maxLength={4}
              value={values.countryCode ? `+${values.countryCode}` : ''}
              onChange={(e) => set('countryCode', e.target.value.replace(/\D/g, '').slice(0, 3))}
              disabled={sending}
            />
          )}
          <input
            id="mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={values.countryCode === '91' ? '98765 43210' : 'Mobile number'}
            maxLength={20}
            value={values.mobile}
            onChange={(e) => set('mobile', e.target.value)}
            disabled={sending}
            aria-invalid={!!errors.mobile || status === 'duplicate'}
            aria-describedby={errors.mobile ? 'mobile-error' : undefined}
          />
        </div>
        {errors.mobile && <p id="mobile-error" className="error" role="alert">{errors.mobile}</p>}
        <p className="hint">Not shown publicly. One response per number.</p>
      </div>

      <div className="field" id="field-comment">
        <label className="label" htmlFor="comment">
          Your feedback <span className="req">*</span>
        </label>
        <textarea
          id="comment"
          rows={4}
          maxLength={COMMENT_MAX}
          placeholder="What worked well? What could be better?"
          value={values.comment}
          onChange={(e) => set('comment', e.target.value)}
          disabled={sending}
          aria-invalid={!!errors.comment}
          aria-describedby={`comment-count${errors.comment ? ' comment-error' : ''}`}
        />
        <div className="field-foot">
          {errors.comment ? (
            <p id="comment-error" className="error" role="alert">{errors.comment}</p>
          ) : (
            <span />
          )}
          <span id="comment-count" className={`counter ${commentLen >= 10 ? 'ok' : ''}`} aria-live="polite">
            {values.comment.length}/{COMMENT_MAX}
          </span>
        </div>
      </div>

      <div className="field" id="field-consent">
        <label className="consent">
          <input
            type="checkbox"
            checked={values.consent}
            onChange={(e) => set('consent', e.target.checked)}
            disabled={sending}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
          />
          <span>{CONSENT_TEXT}</span>
        </label>
        {errors.consent && <p id="consent-error" className="error" role="alert">{errors.consent}</p>}
      </div>

      {status === 'duplicate' && (
        <div className="notice" role="alert">
          We have already received feedback from this mobile number. Thank you!
        </div>
      )}
      {status === 'rejected' && (
        <div className="notice" role="alert">
          Some details were not accepted. Please check each field and try again.
        </div>
      )}
      {status === 'failed' && (
        <div className="notice notice-error" role="alert">
          {supabase ? "Couldn't send your feedback. Check your connection — your answers are kept." : CONFIG_ERROR}
        </div>
      )}

      <button type="submit" className="submit" disabled={sending}>
        {sending ? 'Sending…' : status === 'failed' ? 'Retry' : 'Submit feedback'}
      </button>
    </form>
  )
}
