import type { Approach, Light } from '../types'
import { C, LANE_X, ROAD, ROTATION, WALK } from './geometry'

const LAMP = { red: '#ff3b30', yellow: '#ffc21a', green: '#22d36b' } as const
const OFF = '#2c2f34'

type Lit = { color: string; flash: boolean } | null

function ballLit(l?: Light): Lit {
  if (!l || l.ball === 'off') return null
  if (l.ball === 'red-flash') return { color: LAMP.red, flash: true }
  if (l.ball === 'yellow-flash') return { color: LAMP.yellow, flash: true }
  return { color: LAMP[l.ball], flash: false }
}
function arrowLit(l?: Light): Lit {
  if (!l?.arrow || l.arrow === 'off') return null
  if (l.arrow === 'yellow-flash') return { color: LAMP.yellow, flash: true }
  return { color: LAMP[l.arrow], flash: false }
}

/**
 * Overhead signal heads, seen from above. Each approach's head hangs on a mast arm
 * from the far-right corner, over the lane it controls.
 */
export function SignalHeads({ lights }: { lights: Partial<Record<Approach, Light>> }) {
  const headY = C - ROAD - 16
  const poleX = C + ROAD + WALK / 2
  return (
    <g className="signals">
      {(Object.keys(ROTATION) as Approach[]).map((a) => {
        const l = lights[a]
        const lit = ballLit(l)
        const arrow = arrowLit(l)
        return (
          <g key={a} transform={`rotate(${ROTATION[a]} ${C} ${C})`}>
            {/* shadow of arm and head */}
            <g opacity="0.28" transform="translate(7 9)" filter="url(#soft-shadow)">
              <rect x={LANE_X - 16} y={headY - 2} width={poleX - LANE_X + 16} height={4} fill="#000" />
              <rect x={LANE_X - 12} y={headY - 7} width={24} height={14} fill="#000" />
            </g>
            <rect x={LANE_X - 16} y={headY - 2} width={poleX - LANE_X + 16} height={4} rx={2} fill="#8d9196" />
            <circle cx={poleX} cy={headY} r={6} fill="#6d7176" stroke="#4f5357" />
            {lit && <circle cx={LANE_X} cy={headY + 10} r={18} fill={lit.color} opacity="0.35" className={lit.flash ? 'lamp-flash' : undefined} filter="url(#soft-shadow)" />}
            <rect x={LANE_X - 12} y={headY - 7} width={24} height={14} rx={2.5} fill="#1b1d20" stroke="#f2c94c" strokeWidth="1.2" />
            <circle cx={LANE_X - (arrow || l?.arrow ? 5 : 0)} cy={headY + 3} r={4} fill={lit?.color ?? OFF} className={lit?.flash ? 'lamp-flash' : undefined} />
            {l?.arrow && <circle cx={LANE_X + 5} cy={headY + 3} r={3.4} fill={arrow?.color ?? OFF} className={arrow?.flash ? 'lamp-flash' : undefined} />}
          </g>
        )
      })}
    </g>
  )
}

/** Driver's-eye view of your own signal, drawn in a corner of the scene so it is readable. */
export function SignalPanel({ light, x, y, scale }: { light?: Light; x: number; y: number; scale: number }) {
  const ball = ballLit(light)
  const hasArrow = !!light?.arrow
  const headW = 40
  const gap = 12
  const w = (hasArrow ? headW * 2 + gap : headW) + 24
  const h = 188
  const flashing = light?.ball === 'red-flash' || light?.ball === 'yellow-flash'
  const dark = light?.ball === 'off'
  const caption = dark ? 'Signal dark' : flashing ? (light!.ball === 'red-flash' ? 'Flashing red' : 'Flashing yellow') : 'Your signal'

  const lamp = (cx: number, cy: number, color: string, on: boolean, flash: boolean, glyph?: 'arrow') => (
    <g key={`${cx}-${cy}-${color}`}>
      {on && <circle cx={cx} cy={cy} r={17} fill={color} opacity="0.35" className={flash ? 'lamp-flash' : undefined} />}
      <circle cx={cx} cy={cy} r={13} fill={on ? color : OFF} className={on && flash ? 'lamp-flash' : undefined} stroke="#000" strokeWidth="1" />
      {glyph && <path d={`M${cx - 8} ${cy}l7 -7v4h9v6h-9v4z`} fill={on ? '#1b1d20' : '#3a3e44'} className={on && flash ? 'lamp-flash' : undefined} />}
    </g>
  )

  const ballOn = (c: keyof typeof LAMP) => !!ball && ball.color === LAMP[c]
  const arrowState = light?.arrow ?? 'off'

  return (
    <g transform={`translate(${x - w * scale} ${y}) scale(${scale})`} className="signal-panel" pointerEvents="none">
      <rect width={w} height={h} rx={10} fill="rgba(22,25,29,0.9)" />
      <text x={w / 2} y={20} textAnchor="middle" className="panel-caption">
        {caption}
      </text>
      <g transform="translate(12 44)">
        <rect width={headW} height={132} rx={7} fill="#111315" stroke="#f2c94c" strokeWidth="2" />
        {lamp(headW / 2, 24, LAMP.red, ballOn('red'), !!ball?.flash)}
        {lamp(headW / 2, 66, LAMP.yellow, ballOn('yellow'), !!ball?.flash)}
        {lamp(headW / 2, 108, LAMP.green, ballOn('green'), false)}
      </g>
      {hasArrow && (
        <g transform={`translate(${12 + headW + gap} 44)`}>
          <rect width={headW} height={132} rx={7} fill="#111315" stroke="#f2c94c" strokeWidth="2" />
          {lamp(headW / 2, 20, LAMP.red, arrowState === 'red', false, 'arrow')}
          {lamp(headW / 2, 51, LAMP.yellow, arrowState === 'yellow', false, 'arrow')}
          {lamp(headW / 2, 82, LAMP.yellow, arrowState === 'yellow-flash', true, 'arrow')}
          {lamp(headW / 2, 113, LAMP.green, arrowState === 'green', false, 'arrow')}
        </g>
      )}
    </g>
  )
}
