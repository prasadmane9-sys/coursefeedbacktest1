export const COURSE_NAME = 'Gen AI Accelerator 2.0'
export const ORG_NAME = 'Humaine Labs'

export const DISPLAY_TIME_ZONE = 'Asia/Kolkata'
export const DISPLAY_LOCALE = 'en-IN'

/** How often the dashboard re-reads the public view. PRD: every 5 seconds. */
export const REFRESH_MS = 5000

export const NAME_MIN = 2
export const NAME_MAX = 60
export const COMMENT_MIN = 10
export const COMMENT_MAX = 500

export const CONSENT_TEXT =
  'I agree that my name and number are stored for course feedback. My rating and comment may be shown here without my name.'

/** Country codes offered in the mobile field. +91 is the default. */
export const COUNTRY_CODES: { code: string; label: string }[] = [
  { code: '91', label: '🇮🇳 +91' },
  { code: '1', label: '🇺🇸 +1' },
  { code: '44', label: '🇬🇧 +44' },
  { code: '971', label: '🇦🇪 +971' },
  { code: '65', label: '🇸🇬 +65' },
  { code: '61', label: '🇦🇺 +61' },
  { code: '966', label: '🇸🇦 +966' },
  { code: '974', label: '🇶🇦 +974' },
  { code: '49', label: '🇩🇪 +49' },
  { code: '977', label: '🇳🇵 +977' },
  { code: '94', label: '🇱🇰 +94' },
  { code: '880', label: '🇧🇩 +880' },
]
export const OTHER_CODE = 'other'
