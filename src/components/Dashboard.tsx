import { useCallback, useEffect, useRef, useState } from 'react'
import { CONFIG_ERROR, supabase } from '../lib/supabase'
import { DISPLAY_LOCALE, DISPLAY_TIME_ZONE, REFRESH_MS } from '../lib/constants'

/** A row of the public_feedback view. comment is null when the owner hid it. */
type Row = { created_at: string; rating: number; comment: string | null }

type Props = { refreshKey: number }

export function Dashboard({ refreshKey }: Props) {
  const [rows, setRows] = useState<Row[] | null>(null) // null = first load not finished
  const [failed, setFailed] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const inFlight = useRef(false)

  const load = useCallback(async () => {
    if (!supabase || inFlight.current) return
    inFlight.current = true
    try {
      const { data, error } = await supabase
        .from('public_feedback')
        .select('created_at, rating, comment')
        .order('created_at', { ascending: false })
        .limit(1000)
      if (error) throw error
      setRows(data as Row[])
      setFailed(false)
    } catch {
      setFailed(true) // keep showing the last good data
    } finally {
      inFlight.current = false
      setNow(Date.now())
    }
  }, [])

  // Poll every 5 s while the tab is visible; refetch at once when it becomes visible again.
  useEffect(() => {
    let timer: number | undefined
    const start = () => {
      if (timer === undefined) timer = window.setInterval(load, REFRESH_MS)
    }
    const stop = () => {
      window.clearInterval(timer)
      timer = undefined
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        load()
        start()
      } else stop()
    }
    if (document.visibilityState === 'visible') start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [load])

  // First load, and again straight after this person submits.
  useEffect(() => {
    load()
  }, [load, refreshKey])

  return (
    <section id="dashboard" className="card dashboard" aria-labelledby="dash-title">
      <div className="dash-head">
        <h2 id="dash-title" className="card-title">Live results</h2>
        {supabase && (
          <span className={`live ${failed ? 'live-off' : ''}`}>
            <span className="live-dot" aria-hidden="true" />
            {failed ? 'Reconnecting…' : 'Live'}
          </span>
        )}
      </div>

      {!supabase ? (
        <p className="card-sub">{CONFIG_ERROR}</p>
      ) : rows === null ? (
        <p className="card-sub">{failed ? "Couldn't load results. Retrying…" : 'Loading results…'}</p>
      ) : rows.length === 0 ? (
        <p className="empty">No feedback yet. Be the first.</p>
      ) : (
        <Results rows={rows} now={now} />
      )}
    </section>
  )
}

function Results({ rows, now }: { rows: Row[]; now: number }) {
  const total = rows.length
  const counts = [0, 0, 0, 0, 0, 0] // index = star level
  let sum = 0
  for (const r of rows) {
    counts[r.rating] += 1
    sum += r.rating
  }
  const average = sum / total
  const comments = rows.filter((r) => r.comment) // hidden comments arrive as null; their ratings still count above

  return (
    <>
      <div className="summary">
        <div className="big">
          <span className="avg">{average.toFixed(1)}</span>
          <Stars value={Math.round(average)} label={`Average ${average.toFixed(1)} out of 5`} />
          <span className="total">
            {total} {total === 1 ? 'response' : 'responses'}
          </span>
        </div>

        <ul className="bars" aria-label="Ratings breakdown">
          {[5, 4, 3, 2, 1].map((level) => {
            const pct = total ? (counts[level] / total) * 100 : 0
            return (
              <li key={level} className="bar-row">
                <span className="bar-label">{level}★</span>
                <span
                  className="bar-track"
                  role="img"
                  aria-label={`${level} stars: ${counts[level]} (${Math.round(pct)}%)`}
                >
                  <span className="bar-fill" style={{ width: `${pct}%` }} />
                </span>
                <span className="bar-count">{counts[level]}</span>
              </li>
            )
          })}
        </ul>
      </div>

      <h3 className="comments-title">Comments</h3>
      {comments.length === 0 ? (
        <p className="card-sub">No comments to show yet.</p>
      ) : (
        <ul className="comments">
          {comments.map((c) => (
            <li key={`${c.created_at}-${c.rating}-${c.comment?.slice(0, 16)}`} className="comment">
              <div className="comment-meta">
                <Stars value={c.rating} label={`${c.rating} out of 5`} small />
                <time dateTime={c.created_at} title={formatFull(c.created_at)}>
                  {formatRelative(c.created_at, now)}
                </time>
              </div>
              <p className="comment-text">{c.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function Stars({ value, label, small }: { value: number; label: string; small?: boolean }) {
  return (
    <span className={`stars-static ${small ? 'small' : ''}`} role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? 'on' : ''} aria-hidden="true">★</span>
      ))}
    </span>
  )
}

function formatFull(iso: string) {
  return new Date(iso).toLocaleString(DISPLAY_LOCALE, {
    timeZone: DISPLAY_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatRelative(iso: string, now: number) {
  const secs = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (secs < 60) return 'just now'
  const mins = Math.round(secs / 60)
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  return formatFull(iso)
}
