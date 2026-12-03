const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

type Props = {
  value: number
  onChange: (value: number) => void
  error?: string
  disabled?: boolean
}

/** Five large star buttons, built on real radio inputs so keyboard and screen readers work. */
export function StarRating({ value, onChange, error, disabled }: Props) {
  return (
    <fieldset className="field stars-field" aria-describedby={error ? 'rating-error' : undefined}>
      <legend className="label">
        How would you rate the course? <span className="req">*</span>
      </legend>
      <div className="stars" role="radiogroup" aria-label="Rating out of 5">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={`star ${n <= value ? 'on' : ''}`}>
            <input
              type="radio"
              name="rating"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              disabled={disabled}
              aria-label={`${n} star${n > 1 ? 's' : ''}, ${LABELS[n]}`}
            />
            <span aria-hidden="true">★</span>
          </label>
        ))}
        <span className="star-caption" aria-live="polite">
          {value ? LABELS[value] : ''}
        </span>
      </div>
      {error && (
        <p id="rating-error" className="error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
