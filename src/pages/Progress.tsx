import { Link } from 'react-router-dom'
import { CATEGORIES, MISTAKE_LABELS } from '../data/categories'
import { SCENARIOS } from '../data/scenarios'
import { SignPlate } from '../components/SignPlate'
import { computeStats, resetProgress, useAttempts } from '../state/progress'
import { scenarioHref } from '../state/session'
import { Recommendations } from '../components/Recommendations'
import './Progress.css'

export default function Progress() {
  const stats = computeStats(useAttempts())

  if (stats.total === 0) {
    return (
      <div className="wrap page">
        <h1 className="page-title">Your progress</h1>
        <div className="empty" style={{ marginTop: '1.5rem' }}>
          <p>Your accuracy, weak spots and improvement will show up here after your first decision.</p>
          <Link to="/categories" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Start practicing
          </Link>
        </div>
      </div>
    )
  }

  const maxMistake = stats.mistakes[0]?.count ?? 1

  return (
    <div className="wrap page progress">
      <h1 className="page-title">Your progress</h1>

      <dl className="totals">
        <div>
          <dt>Overall accuracy</dt>
          <dd>{stats.accuracy}%</dd>
        </div>
        <div>
          <dt>Decisions made</dt>
          <dd>{stats.total}</dd>
        </div>
        <div>
          <dt>Scenarios passed</dt>
          <dd>
            {stats.completedScenarios}
            <small> of {SCENARIOS.length}</small>
          </dd>
        </div>
      </dl>

      <div className="progress-grid">
        <section>
          <h2>By category</h2>
          <ul className="cat-bars">
            {CATEGORIES.map((c) => {
              const s = stats.byCategory[c.id]
              return (
                <li key={c.id}>
                  <SignPlate sign={c.sign} size={40} />
                  <div className="bar-body">
                    <div className="bar-label">
                      <span>{c.name}</span>
                      <span className="muted">{s.accuracy === null ? 'Not started' : `${s.accuracy}%`}</span>
                    </div>
                    <div className="bar" aria-hidden="true">
                      <span style={{ width: `${s.accuracy ?? 0}%` }} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section>
          <h2>Most common mistakes</h2>
          {stats.mistakes.length === 0 ? (
            <p className="muted" style={{ marginTop: '0.75rem' }}>
              No mistakes recorded yet.
            </p>
          ) : (
            <ul className="mistakes">
              {stats.mistakes.slice(0, 5).map((m) => (
                <li key={m.tag}>
                  <span>{MISTAKE_LABELS[m.tag]}</span>
                  <span className="mistake-bar" style={{ width: `${(m.count / maxMistake) * 100}%` }} />
                  <span className="mistake-count">{m.count}×</span>
                </li>
              ))}
            </ul>
          )}
          {stats.toReview.length > 0 && (
            <Link className="btn btn-primary" to={scenarioHref(stats.toReview[0], 'review')} style={{ marginTop: '1.25rem' }}>
              Review missed scenarios
            </Link>
          )}
        </section>
      </div>

      <section className="practice-next">
        <h2>Practice next</h2>
        <Recommendations max={4} />
      </section>

      <section className="sessions">
        <h2>Accuracy by session</h2>
        <div className="session-chart" role="img" aria-label={`Accuracy across ${stats.sessions.length} sessions`}>
          {stats.sessions.map((s, i) => (
            <div key={s.sessionId} className="session-col">
              <span className="session-val">{s.accuracy}%</span>
              <span className="session-bar" style={{ height: `${Math.max(s.accuracy, 4)}%` }} />
              <span className="session-label muted">Session {i + 1}</span>
            </div>
          ))}
        </div>
      </section>

      <button
        className="btn btn-quiet muted reset"
        onClick={() => {
          if (window.confirm('Clear all of your progress on this device?')) resetProgress()
        }}
      >
        Clear progress on this device
      </button>
    </div>
  )
}
