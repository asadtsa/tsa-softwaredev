import { Link } from 'react-router-dom'
import { scenarioById } from '../data/scenarios'
import { categoryById } from '../data/categories'
import { computeStats, useAttempts } from '../state/progress'
import { recommend } from '../state/recommend'
import { scenarioHref } from '../state/session'
import { SignPlate } from './SignPlate'
import './Recommendations.css'

/** "Practice next" list, personalised from the user's attempts. */
export function Recommendations({ max = 3 }: { max?: number }) {
  const attempts = useAttempts()
  const recs = recommend(attempts, computeStats(attempts), max)
  if (!recs.length) return <p className="muted">You've passed every scenario. Try a mixed challenge to keep your skills sharp.</p>
  return (
    <ul className="recs">
      {recs.map((r) => {
        const s = scenarioById(r.scenarioId)!
        return (
          <li key={r.scenarioId}>
            <Link to={scenarioHref(s.id, 'practice')} className="rec">
              <SignPlate sign={categoryById(s.categoryId).sign} size={44} />
              <span className="rec-text">
                <span className="rec-title">{s.title}</span>
                <span className="rec-reason muted">{r.reason}</span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
