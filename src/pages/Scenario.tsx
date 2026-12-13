import { useState } from 'react'
import { HowItWorks } from '../components/HowItWorks'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { scenarioById } from '../data/scenarios'
import { categoryById } from '../data/categories'
import { SceneStage } from '../scene/SceneStage'
import { recordAttempt } from '../state/progress'
import { CHALLENGE_LENGTH, challengePosition, recordChallengeResult } from '../state/session'
import type { Mode, Scenario, Verdict } from '../types'
import './Scenario.css'

const MODE_LABEL: Record<Mode, string> = { practice: 'Practice', challenge: 'Challenge', review: 'Review' }
const VERDICT_TITLE: Record<Verdict, string> = {
  correct: 'Safe and correct',
  illegal: 'Not your right-of-way',
  unsafe: 'Unsafe decision',
  overcautious: 'Too cautious',
}

// Keyed by id so moving to the next scenario starts fresh.
export default function ScenarioRoute() {
  const { scenarioId } = useParams()
  const scenario = scenarioById(scenarioId ?? '')
  if (!scenario) {
    return (
      <div className="wrap page">
        <h1>Scenario not found</h1>
        <Link to="/categories">Choose a category</Link>
      </div>
    )
  }
  return <ScenarioPage key={scenario.id} scenario={scenario} />
}

type Phase = 'watch' | 'decide' | 'outcome' | 'done'

function ScenarioPage({ scenario }: { scenario: Scenario }) {
  const [params] = useSearchParams()
  const mode = (params.get('mode') as Mode) ?? 'practice'
  const navigate = useNavigate()
  const category = categoryById(scenario.categoryId)

  const [phase, setPhase] = useState<Phase>(scenario.scene.intro ? 'watch' : 'decide')
  const [runKey, setRunKey] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const choice = scenario.choices.find((c) => c.id === picked)
  const committed = phase === 'outcome' || phase === 'done'

  const pickByVehicle = (vehicleId: string) => {
    const c = scenario.choices.find((x) => x.vehicleId === vehicleId)
    if (c) setPicked(c.id)
  }

  const commit = () => {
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
    if (mode === 'challenge') recordChallengeResult(scenario.id, choice.verdict === 'correct')
    setPhase(choice.outcome ? 'outcome' : 'done')
    setRunKey((k) => k + 1)
  }

  const toFeedback = () => navigate(`/scenario/${scenario.id}/feedback/${picked}?mode=${mode}`)
  const replay = (p: Phase) => {
    setPhase(p)
    setRunKey((k) => k + 1)
  }

  const status =
    phase === 'watch'
      ? 'Watch the situation'
      : phase === 'decide'
        ? scenario.scene.pauseForDecision
          ? 'Traffic paused for your decision'
          : 'Your decision'
        : phase === 'outcome'
          ? 'Playing your decision'
          : choice && VERDICT_TITLE[choice.verdict]
  const tone = phase === 'done' && choice ? (choice.verdict === 'correct' ? 'good' : choice.verdict === 'overcautious' ? 'warn' : 'bad') : 'neutral'
  const vehiclePicks = scenario.choices.filter((c) => c.vehicleId).map((c) => c.vehicleId!)

  return (
    <div className="wrap page scenario">
      <p className="crumbs">
        <span className="mode-pill">
          {mode === 'challenge' && challengePosition(scenario.id) > 0
            ? `Challenge ${challengePosition(scenario.id)} of ${CHALLENGE_LENGTH}`
            : `${MODE_LABEL[mode]} mode`}
        </span>
        <span className="muted">{category.name}</span>
      </p>
      <div className="scenario-grid">
        <figure className="scenario-scene">
          <SceneStage
            scene={scenario.scene}
            outcome={committed ? choice?.outcome : undefined}
            runKey={runKey}
            onDone={() => setPhase((p) => (p === 'watch' ? 'decide' : p === 'outcome' ? 'done' : p))}
            status={status}
            statusTone={tone}
            onReplay={
              phase === 'decide' && scenario.scene.intro
                ? () => replay('watch')
                : phase === 'done' && choice?.outcome
                  ? () => replay('outcome')
                  : undefined
            }
            replayLabel={phase === 'done' ? 'Watch again' : 'Replay'}
            selectable={phase === 'decide' ? vehiclePicks : []}
            selected={phase === 'decide' ? choice?.vehicleId : null}
            onSelect={pickByVehicle}
          />
        </figure>

        <section className="scenario-panel" aria-labelledby="q">
          <HowItWorks canTapCars={vehiclePicks.length > 0} />
          <h1 className="scenario-title">{scenario.title}</h1>
          <p className="situation">{scenario.situation}</p>

          {!committed ? (
            <>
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
              <button className="btn btn-primary commit" disabled={!picked} onClick={commit}>
                Make this decision
              </button>
              {phase === 'watch' && <p className="hint muted">You can decide now or wait until the cars stop.</p>}
            </>
          ) : (
            <div className="result" aria-live="polite">
              <p>
                You chose: <strong>{choice!.label}</strong>
              </p>
              {phase === 'done' ? (
                <>
                  <h2 className={`result-title verdict-text-${choice!.verdict}`}>{VERDICT_TITLE[choice!.verdict]}</h2>
                  <button className="btn btn-primary commit" onClick={toFeedback} autoFocus>
                    See why
                  </button>
                </>
              ) : (
                <>
                  <h2 className="result-title">Watch what happens</h2>
                  <button className="btn btn-quiet" onClick={toFeedback}>
                    Skip to the explanation
                  </button>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
