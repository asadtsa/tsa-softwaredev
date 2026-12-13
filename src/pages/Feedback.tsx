import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { scenarioById } from '../data/scenarios'
import { SceneStage } from '../scene/SceneStage'
import { computeStats, useAttempts } from '../state/progress'
import { nextScenarioId, scenarioHref } from '../state/session'
import type { Choice, Mode, Scenario, Verdict } from '../types'
import type { Stats } from '../state/progress'
import type { NavigateFunction } from 'react-router-dom'
import './Feedback.css'

interface BodyProps {
  scenario: Scenario
  choice: Choice
  right: Choice
  correct: boolean
  mode: Mode
  stats: Stats
  navigate: NavigateFunction
}

const HEADLINE: Record<Verdict, string> = {
  correct: 'Safe and correct',
  illegal: 'Not your right-of-way',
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
  return <FeedbackBody key={`${scenario.id}-${choice.id}`} {...{ scenario, choice, right, correct, mode, stats, navigate }} />
}

function FeedbackBody({ scenario, choice, right, correct, mode, stats, navigate }: BodyProps) {
  const [showing, setShowing] = useState<'safe' | 'yours'>('safe')
  const [runKey, setRunKey] = useState(0)
  const shown = showing === 'safe' ? right : choice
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
            ) : mode === 'challenge' ? (
              <Link className="btn btn-primary" to="/challenge/results">
                See your challenge results
              </Link>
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
          {!correct && (
            <div className="fb-toggle" role="tablist" aria-label="Which decision to show">
              {(['safe', 'yours'] as const).map((k) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={showing === k}
                  onClick={() => {
                    setShowing(k)
                    setRunKey((r) => r + 1)
                  }}
                >
                  {k === 'safe' ? 'The safe way' : 'Your decision'}
                </button>
              ))}
            </div>
          )}
          <SceneStage
            scene={scenario.scene}
            outcome={shown.outcome}
            runKey={runKey}
            status={showing === 'safe' ? 'The safe way' : 'Your decision'}
            statusTone={showing === 'safe' ? 'good' : 'bad'}
            onReplay={() => setRunKey((r) => r + 1)}
            replayLabel="Watch again"
          />
        </figure>
      </div>
    </div>
  )
}
