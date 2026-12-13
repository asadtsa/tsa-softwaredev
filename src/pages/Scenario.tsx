import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { scenarioById } from '../data/scenarios'
import { categoryById } from '../data/categories'
import { IntersectionScene } from '../scene/IntersectionScene'
import { recordAttempt } from '../state/progress'
import type { Mode } from '../types'
import './Scenario.css'

const MODE_LABEL: Record<Mode, string> = { practice: 'Practice', challenge: 'Challenge', review: 'Review' }

// Keyed by id so moving to the next scenario starts with a clean choice.
export default function ScenarioRoute() {
  const { scenarioId } = useParams()
  return <ScenarioPage key={scenarioId} scenarioId={scenarioId ?? ''} />
}

function ScenarioPage({ scenarioId }: { scenarioId: string }) {
  const [params] = useSearchParams()
  const mode = (params.get('mode') as Mode) ?? 'practice'
  const navigate = useNavigate()
  const scenario = scenarioById(scenarioId)
  const [picked, setPicked] = useState<string | null>(null)

  if (!scenario) {
    return (
      <div className="wrap page">
        <h1>Scenario not found</h1>
        <Link to="/categories">Choose a category</Link>
      </div>
    )
  }
  const category = categoryById(scenario.categoryId)

  const submit = () => {
    const choice = scenario.choices.find((c) => c.id === picked)
    if (!choice) return
    recordAttempt({
      scenarioId: scenario.id,
      categoryId: scenario.categoryId,
      choiceId: choice.id,
      verdict: choice.verdict,
      correct: choice.verdict === 'correct',
      mistake: choice.mistake,
      mode,
    })
    navigate(`/scenario/${scenario.id}/feedback/${choice.id}?mode=${mode}`)
  }

  return (
    <div className="wrap page scenario">
      <p className="crumbs">
        <span className="mode-pill">{MODE_LABEL[mode]} mode</span>
        <span className="muted">{category.name}</span>
      </p>
      <div className="scenario-grid">
        <figure className="scenario-scene">
          <IntersectionScene scene={scenario.scene} />
        </figure>

        <section className="scenario-panel" aria-labelledby="q">
          <h1 className="scenario-title">{scenario.title}</h1>
          <p className="situation">{scenario.situation}</p>
          <h2 id="q" className="question">
            {scenario.question}
          </h2>
          <div className="choices" role="radiogroup" aria-labelledby="q">
            {scenario.choices.map((c, i) => (
              <button
                key={c.id}
                role="radio"
                aria-checked={picked === c.id}
                className={`choice ${picked === c.id ? 'is-picked' : ''}`}
                onClick={() => setPicked(c.id)}
              >
                <span className="choice-key" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-primary commit" disabled={!picked} onClick={submit}>
            Make this decision
          </button>
        </section>
      </div>
    </div>
  )
}
