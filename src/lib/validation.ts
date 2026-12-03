import { COMMENT_MAX, COMMENT_MIN, NAME_MAX, NAME_MIN } from './constants'

export type FormValues = {
  rating: number
  name: string
  countryCode: string // digits only, e.g. "91"
  mobile: string // as typed
  comment: string
  consent: boolean
}

export type FieldErrors = Partial<Record<'rating' | 'name' | 'mobile' | 'comment' | 'consent', string>>

/** Error messages exactly as the PRD specifies. */
export const MESSAGES = {
  rating: 'Please choose a rating',
  name: 'Please enter your name',
  mobile: 'Please enter a valid mobile number',
  comment: 'Please write at least 10 characters',
  commentTooLong: `Please keep it under ${COMMENT_MAX} characters`,
  consent: 'Please tick to continue',
} as const

/**
 * Turns what the participant typed into E.164 (+<code><number>), or null if invalid.
 * India (+91): exactly 10 digits; a leading 0 or a repeated 91 prefix is forgiven.
 * Elsewhere: 7 to 12 digits, 15 digits max in total.
 * Mirrors the CHECK constraint in db/schema.sql.
 */
export function normaliseMobile(countryCode: string, typed: string): string | null {
  const code = countryCode.replace(/\D/g, '')
  if (!/^[1-9]\d{0,2}$/.test(code)) return null

  let digits = typed.replace(/[\s\-().]/g, '')
  if (digits.startsWith('+')) {
    // They typed the full international number; it must match the chosen code.
    if (!digits.startsWith('+' + code)) return null
    digits = digits.slice(1 + code.length)
  }
  if (!/^\d+$/.test(digits)) return null

  if (code === '91') {
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
    return digits.length === 10 ? `+91${digits}` : null
  }

  if (digits.length < 7 || digits.length > 12) return null
  if (code.length + digits.length > 15) return null
  return `+${code}${digits}`
}

export function validate(v: FormValues): { errors: FieldErrors; mobile: string | null } {
  const errors: FieldErrors = {}

  if (!Number.isInteger(v.rating) || v.rating < 1 || v.rating > 5) errors.rating = MESSAGES.rating

  const name = v.name.trim()
  if (name.length < NAME_MIN || name.length > NAME_MAX) errors.name = MESSAGES.name

  const mobile = normaliseMobile(v.countryCode, v.mobile)
  if (!mobile) errors.mobile = MESSAGES.mobile

  const comment = v.comment.trim()
  if (comment.length < COMMENT_MIN) errors.comment = MESSAGES.comment
  else if (comment.length > COMMENT_MAX) errors.comment = MESSAGES.commentTooLong

  if (!v.consent) errors.consent = MESSAGES.consent

  return { errors, mobile }
}
