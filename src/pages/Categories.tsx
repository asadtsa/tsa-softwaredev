import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import { scenariosIn } from '../data/scenarios'
import { SignPlate } from '../components/SignPlate'
import { computeStats, useAttempts } from '../state/progress'
import './Categories.css'

export default function Categories() {
  const stats = computeStats(useAttempts())
  return (
    <div className="wrap page">
      <h1 className="page-title">Choose what to practice</h1>
      <p className="muted page-sub">Each category is marked with the warning sign you'd see on the road.</p>
      <ul className="cat-grid">
        {CATEGORIES.map((c) => {
          const count = scenariosIn(c.id).length
          const s = stats.byCategory[c.id]
          return (
            <li key={c.id}>
              <Link to={`/categories/${c.id}`} className="cat-plate">
                <SignPlate sign={c.sign} size={104} />
                <div>
                  <h2>{c.name}</h2>
                  <p className="muted">{c.summary}</p>
                  <p className="cat-meta">
                    {count ? `${count} ${count === 1 ? 'scenario' : 'scenarios'}` : 'Scenarios coming soon'}
                    {s.accuracy !== null && <span> · {s.accuracy}% correct</span>}
                  </p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
