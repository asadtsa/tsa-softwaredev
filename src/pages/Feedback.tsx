import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { scenarioById } from '../data/scenarios'
import { IntersectionScene } from '../scene/IntersectionScene'
import { computeStats, useAttempts } from '../state/progress'
import { nextScenarioId, scenarioHref } from '../state/session'
import type { Mode, Verdict } from '../types'
import './Feedback.css'

const HEADLINE: Record<Verdict, string> = {
  correct: 'Safe and correct',
  illegal: 'Not your turn',
  unsafe: 'Unsafe decision',
  overcautious: 'Too cautious',
}

export default function Feedback() {
  const { scenarioId, choiceId } = useParams()
  const [params] = useSearchParams()
  const mode = (params.get('mode') as Mode) ?? 'practice'
  const navigate = useNavigate()
  const stats = computeStats(useAttempts())
  const scenario = scenarioById(scenarioId ?? '')
  const choice = scenario?.choices.find((c) => c.id === choiceId)

  if (!scenario || !choice) {
    return (
      <div className="wrap page">
        <h1>Nothing to show here</h1>
        <Link to="/categories">Choose a category</Link>
      </div>
    )
  }
  const correct = choice.verdict === 'correct'
  const right = scenario.choices.find((c) => c.verdict === 'correct')!
  const next = nextScenarioId(mode, scenario.id, stats, scenario.categoryId)

  return (
    <div className="wrap page feedback">
      <section className={`verdict verdict-${choice.verdict}`} aria-live="polite">
        <span className="verdict-mark" aria-hidden="true">
          {correct ? '✓' : '!'}
        </span>
        <div>
          <h1>{HEADLINE[choice.verdict]}</h1>
          <p>
            You chose: <strong>{choice.label}</strong>
          </p>
        </div>
      </section>

      <div className="fb-grid">
        <div className="fb-body">
          <h2>Why</h2>
          <p>{choice.explanation}</p>

          <div className="rule-plate">
            <p className="rule-name">{scenario.rule.name}</p>
            <p>{scenario.rule.text}</p>
          </div>

          {!correct && (
            <>
              <h2>What to do instead</h2>
              <p className="instead">
                <strong>{right.label}</strong>
              </p>
              <p>{scenario.correctApproach}</p>
            </>
          )}

          <div className="fb-actions">
            {next ? (
              <button className="btn btn-primary" onClick={() => navigate(scenarioHref(next, mode))}>
                Next scenario
              </button>
            ) : (
              <Link className="btn btn-primary" to={mode === 'practice' ? `/categories/${scenario.categoryId}` : '/progress'}>
                {mode === 'practice' ? 'Finish category' : 'See your progress'}
              </Link>
            )}
            {!correct && (
              <Link className="btn btn-secondary" to={scenarioHref(scenario.id, mode)}>
                Try again
              </Link>
            )}
          </div>
        </div>
        <figure className="fb-scene">
          <IntersectionScene scene={scenario.scene} />
        </figure>
      </div>
    </div>
  )
}
