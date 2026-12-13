import { Link, useNavigate } from 'react-router-dom'
import { IntersectionScene } from '../scene/IntersectionScene'
import { SCENARIOS } from '../data/scenarios'
import { categoryById } from '../data/categories'
import { computeStats, useAttempts } from '../state/progress'
import { nextScenarioId, scenarioHref } from '../state/session'
import './Home.css'

export default function Home() {
  const stats = computeStats(useAttempts())
  const navigate = useNavigate()
  const preview = SCENARIOS[0].scene

  const startChallenge = () => {
    const id = nextScenarioId('challenge', null, stats)
    if (id) navigate(scenarioHref(id, 'challenge'))
  }

  return (
    <div className="home">
      <section className="hero wrap">
        <div className="hero-copy">
          <h1>Practice the decisions before you face them on the road.</h1>
          <p className="hero-lede">
            Read a traffic situation, choose what to do, and see why it was safe or not. Every scenario is
            based on the rules in U.S. driver handbooks.
          </p>
          <div className="hero-actions">
            <Link to="/categories" className="btn btn-primary">
              Start practicing
            </Link>
            <button className="btn btn-secondary" onClick={startChallenge}>
              Take a mixed challenge
            </button>
          </div>
          {stats.total > 0 && (
            <p className="hero-stats muted">
              {stats.accuracy}% accurate across {stats.total} decisions.{' '}
              <Link to="/progress">See your progress</Link>
            </p>
          )}
        </div>
        <figure className="hero-scene">
          <IntersectionScene scene={preview} />
          <figcaption>
            You stopped at the same moment as the pickup on your right. Who goes first?
          </figcaption>
        </figure>
      </section>

      {stats.weakest && (
        <section className="wrap recommend">
          <p>
            You've missed several <strong>{categoryById(stats.weakest).name.toLowerCase()}</strong> scenarios.
          </p>
          <Link className="btn btn-primary" to={`/categories/${stats.weakest}`}>
            Practice this category
          </Link>
        </section>
      )}

      <section className="wrap modes">
        <h2>Three ways to practice</h2>
        <ul>
          <li>
            <h3>Practice</h3>
            <p>Pick one category and work through its scenarios with feedback after every decision.</p>
            <Link to="/categories">Choose a category</Link>
          </li>
          <li>
            <h3>Challenge</h3>
            <p>Scenarios from every category, in random order, so you can't predict what's coming.</p>
            <button className="btn-quiet btn" onClick={startChallenge}>
              Start a challenge
            </button>
          </li>
          <li>
            <h3>Review</h3>
            <p>Retry the scenarios you got wrong until the right move feels obvious.</p>
            {stats.toReview.length ? (
              <Link to={scenarioHref(stats.toReview[0], 'review')}>
                Review {stats.toReview.length} missed {stats.toReview.length === 1 ? 'scenario' : 'scenarios'}
              </Link>
            ) : (
              <span className="muted">Nothing to review yet.</span>
            )}
          </li>
        </ul>
      </section>
    </div>
  )
}
