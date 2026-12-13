import { useState } from 'react'
import './HowItWorks.css'

const KEY = 'dps.hint.dismissed'
const seen = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** A short first-visit explanation of the scenario flow. Dismissed once, it stays hidden. */
export function HowItWorks({ canTapCars }: { canTapCars: boolean }) {
  const [hidden, setHidden] = useState(seen)
  if (hidden) return null
  const dismiss = () => {
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* storage unavailable: hide for this visit only */
    }
    setHidden(true)
  }
  return (
    <aside className="how" aria-label="How scenarios work">
      <ol>
        <li>Watch the traffic in the scene. Use Replay to see it again.</li>
        <li>{canTapCars ? 'Tap a car in the scene, or pick an answer below.' : 'Pick the answer you would choose on the road.'}</li>
        <li>Watch your decision play out, then see why it was safe or not.</li>
      </ol>
      <button className="btn btn-quiet" onClick={dismiss}>
        Got it
      </button>
    </aside>
  )
}
