import { Link, useNavigate } from 'react-router-dom'
import { scenarioById } from '../data/scenarios'
import { categoryById } from '../data/categories'
import { SignPlate } from '../components/SignPlate'
import { computeStats, useAttempts } from '../state/progress'
import { currentChallenge, scenarioHref, startChallenge } from '../state/session'
import './ChallengeResults.css'

export default function ChallengeResults() {
  const navigate = useNavigate()
  const stats = computeStats(useAttempts())
  const run = currentChallenge()

  const again = () => navigate(scenarioHref(startChallenge(stats), 'challenge'))

  if (!run || !Object.keys(run.results).length) {
    return (
      <div className="wrap page">
        <h1 className="page-title">No challenge results yet</h1>
        <p className="muted page-sub">Finish a challenge to see your score here.</p>
        <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={again}>
          Start a challenge
        </button>
      </div>
    )
  }

  const answered = run.ids.filter((id) => id in run.results)
  const score = answered.filter((id) => run.results[id]).length
  const pct = Math.round((score / answered.length) * 100)
  const message =
    pct === 100 ? 'A perfect run.' : pct >= 80 ? 'Strong driving. A few things to tighten up.' : pct >= 50 ? 'A solid start. Review the misses below.' : 'Worth another look. Review the misses below.'

  return (
    <div className="wrap page results">
      <section className="score">
        <p className="score-num">
          {score}
          <span>/{answered.length}</span>
        </p>
        <div>
          <h1>Challenge complete</h1>
          <p className="muted">{message}</p>
        </div>
      </section>

      <ol className="run-list">
        {run.ids.map((id) => {
          const s = scenarioById(id)
          if (!s) return null
          const r = run.results[id]
          return (
            <li key={id} className={r === undefined ? 'skipped' : r ? 'ok' : 'miss'}>
              <SignPlate sign={categoryById(s.categoryId).sign} size={36} />
              <span className="run-title">{s.title}</span>
              <span className="run-result">{r === undefined ? 'Skipped' : r ? 'Correct' : 'Missed'}</span>
              {r === false && (
                <Link to={scenarioHref(id, 'review')} className="run-retry">
                  Retry
                </Link>
              )}
            </li>
          )
        })}
      </ol>

      <div className="results-actions">
        <button className="btn btn-primary" onClick={again}>
          Start another challenge
        </button>
        <Link className="btn btn-secondary" to="/progress">
          See your progress
        </Link>
      </div>
    </div>
  )
}
