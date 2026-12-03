import { useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { FeedbackForm } from './components/FeedbackForm'
import { COURSE_NAME, ORG_NAME } from './lib/constants'

export default function App() {
  // Bumped after a successful submit so the dashboard refetches immediately.
  const [submitCount, setSubmitCount] = useState(0)

  return (
    <>
      <header className="masthead">
        <div className="wrap">
          <p className="eyebrow">{ORG_NAME}</p>
          <h1>{COURSE_NAME}</h1>
          <p className="lede">Course feedback · live results below</p>
        </div>
      </header>

      <main className="wrap">
        <FeedbackForm onSubmitted={() => setSubmitCount((n) => n + 1)} />

        <Dashboard refreshKey={submitCount} />
      </main>

      <footer className="foot wrap">
        <p>Names and mobile numbers are never shown on this page.</p>
      </footer>
    </>
  )
}
