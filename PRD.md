# PRD: Course Feedback App
Dec 3, 2026 · Prasad Mane

## Problem and goal
Build a one-page web app where participants of the current course rate it and comment in under a minute, with results visible live below the form.
- Problem: there is no single place to collect ratings and comments from participants and see them as they arrive.
- Goal 1: at least 80% of participants submit feedback (proposed target).
- Goal 2: a participant finishes the form in under 60 seconds on a phone.
- Goal 3: a new response appears on the dashboard within 10 seconds, without a page refresh.

## Users and scope
| User | What they need |
|---|---|
| Participant | Rate the course, leave a short comment, see how others rated it |
| Course owner | See every response with name and mobile, hide a bad comment, export the data |

Out of scope for v1: participant logins/OTP; multiple courses or an admin panel; WhatsApp/email reminders; AI summaries.

Assumptions: fewer than 200 participants, mostly on phones; mostly Indian numbers, other codes allowed; one response per mobile; open to anyone with the link; Humaine Labs branding (ink black, gold #E8A838, Arial).

## Requirements
Form on top, live dashboard below on the same page. The dashboard never shows names or mobile numbers.

| Field | Rule | Error message |
|---|---|---|
| Star rating | Required, 1 to 5, large tap targets | Please choose a rating |
| Name | Required, 2 to 60 characters | Please enter your name |
| Mobile number | Required, defaults to +91; 10 digits for India, 7 to 12 elsewhere | Please enter a valid mobile number |
| Feedback | Required, 10 to 500 characters, live counter | Please write at least 10 characters |
| Consent | Required tick box | Please tick to continue |

- Submit disabled while sending. Success: thank-you message and scroll to dashboard. Repeat mobile: say feedback already received. Network failure: keep input, offer retry.
- Dashboard: average to one decimal and total; bar per star level 5→1; comments newest first with stars and time, no names; refresh every 5 s; empty state "No feedback yet. Be the first."; hidden comments disappear but their rating counts.
- Nice to have: dashboard unlocks after submitting; passcode owner view with CSV; QR code.

## Data, privacy and tech
Columns: id, created_at (public), rating (public), name, mobile (unique, with country code), comment (public), consent, is_hidden (owner-set).
- Public can insert but not read the main table; dashboard reads a restricted view (rating, comment, time; hidden comments blank). Enforced with Supabase RLS and DB-level validation.
- Consent text: "I agree that my name and number are stored for course feedback. My rating and comment may be shown here without my name."
- The service key never goes into page code or chat. Check DPDP obligations and set a date to delete mobile numbers.
- Supabase pauses free projects after one week of inactivity.

## Acceptance checks
- [ ] A valid submission saves and appears on a second device within 10 seconds.
- [ ] Each invalid field shows its error and nothing is saved.
- [ ] A repeat mobile number is rejected with a clear message.
- [ ] Reading the main table with the public key returns no names or numbers.
- [ ] A hidden comment disappears from the dashboard.
- [ ] The page works at 360 px width without sideways scrolling.

## Decisions (Dec 3, 2026)
Course: Gen AI Accelerator 2.0, no client rules · Dashboard always visible · Comments anonymous · One response per number. Open: go-live date, mobile deletion date.
