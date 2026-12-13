import { useEffect, useMemo, useRef } from 'react'
import type { Playback, SceneSpec } from '../types'
import { IntersectionScene } from './IntersectionScene'
import { RoadScene } from './RoadScene'
import { joinPlayback, playbackEnd, reducedMotion, useClock } from './timeline'
import './stage.css'

interface Props {
  scene: SceneSpec
  /** When set, plays this outcome from the end of the intro. Otherwise plays the intro. */
  outcome?: Playback
  /** Change to replay from the start. */
  runKey: number
  onDone?: () => void
  /** Small status shown over the scene, e.g. "Traffic paused". */
  status?: string
  statusTone?: 'neutral' | 'good' | 'bad' | 'warn'
  onReplay?: () => void
  replayLabel?: string
  selectable?: string[]
  selected?: string | null
  onSelect?: (id: string) => void
  quiet?: boolean
}

/** A scene plus its clock: plays the intro or an outcome, and reports when it finishes. */
export function SceneStage({ scene, outcome, runKey, onDone, status, statusTone = 'neutral', onReplay, replayLabel = 'Replay', selectable, selected, onSelect, quiet }: Props) {
  const { playback, from, to } = useMemo(() => {
    if (!outcome) return { playback: scene.intro, from: 0, to: playbackEnd(scene.intro) }
    const joined = joinPlayback(scene.intro, outcome, scene)
    return { playback: joined.playback, from: joined.offset, to: playbackEnd(joined.playback) }
  }, [scene, outcome])

  const { t, playing } = useClock(from, to, `${runKey}`)
  const done = useRef(onDone)
  done.current = onDone
  const wasPlaying = useRef(false)
  useEffect(() => {
    if (wasPlaying.current && !playing) done.current?.()
    wasPlaying.current = playing
  }, [playing])
  // Nothing to play (or reduced motion): report done straight away.
  useEffect(() => {
    if (to <= from || reducedMotion()) done.current?.()
  }, [from, to, runKey])

  return (
    <div className="stage">
      {scene.layout === 'road' ? (
        <RoadScene scene={scene} playback={playback} t={t} quiet={quiet} selectable={playing ? [] : selectable} selected={selected} onSelect={onSelect} />
      ) : (
        <IntersectionScene
          scene={scene}
          playback={playback}
          t={t}
          quiet={quiet}
          selectable={playing ? [] : selectable}
          selected={selected}
          onSelect={onSelect}
        />
      )}
      {status && <p className={`stage-status tone-${statusTone}`}>{status}</p>}
      {onReplay && !playing && (
        <button className="stage-replay" onClick={onReplay}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {replayLabel}
        </button>
      )}
    </div>
  )
}
