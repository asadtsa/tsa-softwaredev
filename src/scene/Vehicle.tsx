import type { VehicleKind } from '../types'

// Top-down vehicle sprites, drawn facing up (-y) and centred on (0, 0).
// Light comes from the top-left; shadows fall to the bottom-right across the whole scene.

export const VEHICLE_SIZE: Record<VehicleKind, { w: number; l: number }> = {
  sedan: { w: 38, l: 80 },
  suv: { w: 41, l: 88 },
  pickup: { w: 42, l: 96 },
  police: { w: 38, l: 82 },
  ambulance: { w: 46, l: 112 },
  bus: { w: 50, l: 160 },
}

interface Props {
  kind: VehicleKind
  color: string
  braking?: boolean
  signal?: 'left' | 'right'
  /** School bus: stop arm out, red lights flashing. */
  stopArm?: boolean
}

export function Vehicle({ kind, color, braking, signal, stopArm }: Props) {
  const { w, l } = VEHICLE_SIZE[kind]
  const x0 = -w / 2
  const y0 = -l / 2
  const bodyColor = kind === 'bus' ? '#F2B705' : kind === 'ambulance' ? '#F4F4F1' : kind === 'police' ? '#16181C' : color

  return (
    <g className="vehicle">
      {/* contact shadow */}
      <rect x={x0 + 5} y={y0 + 7} width={w} height={l} rx={w * 0.3} fill="#000" opacity="0.38" filter="url(#soft-shadow)" />

      {/* mirrors */}
      {kind !== 'bus' && (
        <>
          <ellipse cx={x0 - 2} cy={y0 + l * 0.3} rx={4} ry={2.6} fill={bodyColor} stroke="#0006" strokeWidth="0.6" />
          <ellipse cx={-x0 + 2} cy={y0 + l * 0.3} rx={4} ry={2.6} fill={bodyColor} stroke="#0006" strokeWidth="0.6" />
        </>
      )}

      {/* body */}
      <rect x={x0} y={y0} width={w} height={l} rx={kind === 'bus' ? 7 : w * 0.3} fill={bodyColor} />
      <rect x={x0} y={y0} width={w} height={l} rx={kind === 'bus' ? 7 : w * 0.3} fill="url(#body-shade)" />
      <rect x={x0} y={y0} width={w} height={l} rx={kind === 'bus' ? 7 : w * 0.3} fill="url(#body-light)" />

      {kind === 'bus' ? <BusDetail w={w} l={l} /> : kind === 'pickup' ? <PickupDetail w={w} l={l} /> : kind === 'ambulance' ? <AmbulanceDetail w={w} l={l} /> : <CarDetail w={w} l={l} roof={bodyColor} />}

      {kind === 'police' && (
        <>
          <rect x={x0 + 3} y={y0 + l * 0.4} width={w - 6} height={l * 0.2} fill="#F4F4F1" opacity="0.95" />
          <rect x={-w / 2 + 6} y={-3} width={(w - 12) / 2} height={6} rx={2} fill="#E0262B" className="lightbar-a" />
          <rect x={0} y={-3} width={(w - 12) / 2} height={6} rx={2} fill="#1E5BD8" className="lightbar-b" />
        </>
      )}

      {/* headlights */}
      <ellipse cx={x0 + 7} cy={y0 + 2.5} rx={5} ry={2.2} fill="#FFF8DC" />
      <ellipse cx={-x0 - 7} cy={y0 + 2.5} rx={5} ry={2.2} fill="#FFF8DC" />

      {/* tail lights */}
      <rect x={x0 + 3} y={-y0 - 3.5} width={8} height={3} rx={1.2} fill={braking ? '#FF2A2A' : '#8E1B1B'} />
      <rect x={-x0 - 11} y={-y0 - 3.5} width={8} height={3} rx={1.2} fill={braking ? '#FF2A2A' : '#8E1B1B'} />
      {braking && (
        <ellipse cx={0} cy={-y0 + 8} rx={w * 0.7} ry={10} fill="url(#brake-glow)" />
      )}

      {stopArm && (
        <g>
          {/* stop arm swings out from the driver's side */}
          <rect x={x0 - 16} y={y0 + 33} width={16} height={3} fill="#2b2d30" />
          <polygon
            points={Array.from({ length: 8 }, (_, i) => {
              const a = (Math.PI / 4) * i + Math.PI / 8
              return `${x0 - 22 + 11 * Math.cos(a)},${y0 + 34.5 + 11 * Math.sin(a)}`
            }).join(' ')}
            fill="#C1121F"
            stroke="#fff"
            strokeWidth="1.4"
          />
          {[
            [x0 + 6, y0 + 4],
            [-x0 - 6, y0 + 4],
            [x0 + 6, -y0 - 4],
            [-x0 - 6, -y0 - 4],
          ].map(([cx, cy], i) => (
            <g key={i} className="lamp-flash" style={{ animationDelay: i % 2 ? '0.5s' : '0s' }}>
              <circle cx={cx} cy={cy} r={10} fill="#ff2a2a" opacity="0.35" />
              <circle cx={cx} cy={cy} r={3.6} fill="#ff2a2a" />
            </g>
          ))}
        </g>
      )}

      {/* turn signal: front and rear corner on the signalling side */}
      {signal && (
        <g className="turn-signal">
          <circle cx={signal === 'left' ? x0 + 2.5 : -x0 - 2.5} cy={y0 + 6} r={3.4} fill="#FFB020" />
          <circle cx={signal === 'left' ? x0 + 2.5 : -x0 - 2.5} cy={-y0 - 6} r={3.4} fill="#FFB020" />
          <circle cx={signal === 'left' ? x0 + 2.5 : -x0 - 2.5} cy={y0 + 6} r={9} fill="url(#amber-glow)" />
          <circle cx={signal === 'left' ? x0 + 2.5 : -x0 - 2.5} cy={-y0 - 6} r={9} fill="url(#amber-glow)" />
        </g>
      )}
    </g>
  )
}

function CarDetail({ w, l, roof }: { w: number; l: number; roof: string }) {
  const x0 = -w / 2
  const y0 = -l / 2
  const ws = y0 + l * 0.24 // windshield bottom edge (towards hood)
  const we = y0 + l * 0.4
  const rs = y0 + l * 0.7
  const re = y0 + l * 0.82
  return (
    <g>
      {/* hood crease */}
      <path d={`M${x0 + w * 0.3} ${y0 + 6} Q0 ${ws - 4} ${-x0 - w * 0.3} ${y0 + 6}`} fill="none" stroke="#0000002a" strokeWidth="1" />
      {/* windshield */}
      <path d={`M${x0 + 4} ${we} L${x0 + 6} ${ws} Q0 ${ws - 4} ${-x0 - 6} ${ws} L${-x0 - 4} ${we} Q0 ${we - 3} ${x0 + 4} ${we} Z`} fill="url(#glass)" />
      {/* side windows */}
      <path d={`M${x0 + 2.5} ${we + 1} L${x0 + 4} ${rs - 1} L${x0 + 6.5} ${rs - 1} L${x0 + 6.5} ${we + 1} Z`} fill="#1b232d" />
      <path d={`M${-x0 - 2.5} ${we + 1} L${-x0 - 4} ${rs - 1} L${-x0 - 6.5} ${rs - 1} L${-x0 - 6.5} ${we + 1} Z`} fill="#1b232d" />
      {/* roof */}
      <rect x={x0 + 6.5} y={we} width={w - 13} height={rs - we} rx={4} fill={roof} />
      <rect x={x0 + 6.5} y={we} width={w - 13} height={rs - we} rx={4} fill="url(#roof-light)" />
      {/* rear window */}
      <path d={`M${x0 + 5} ${rs} Q0 ${rs + 2} ${-x0 - 5} ${rs} L${-x0 - 7} ${re} Q0 ${re + 2} ${x0 + 7} ${re} Z`} fill="url(#glass)" />
    </g>
  )
}

function PickupDetail({ w, l }: { w: number; l: number }) {
  const x0 = -w / 2
  const y0 = -l / 2
  const ws = y0 + l * 0.22
  const we = y0 + l * 0.34
  const cabEnd = y0 + l * 0.5
  return (
    <g>
      <path d={`M${x0 + 4} ${we} L${x0 + 6} ${ws} Q0 ${ws - 4} ${-x0 - 6} ${ws} L${-x0 - 4} ${we} Z`} fill="url(#glass)" />
      <rect x={x0 + 6} y={we} width={w - 12} height={cabEnd - we - 6} rx={3} fill="url(#roof-light)" />
      <rect x={x0 + 6} y={cabEnd - 6} width={w - 12} height={4} rx={1} fill="#1b232d" />
      {/* bed */}
      <rect x={x0 + 4} y={cabEnd + 1} width={w - 8} height={-y0 - 5 - cabEnd} rx={2} fill="#0000002e" />
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1={x0 + 4 + (w - 8) * t} y1={cabEnd + 3} x2={x0 + 4 + (w - 8) * t} y2={-y0 - 7} stroke="#00000022" strokeWidth="1.4" />
      ))}
    </g>
  )
}

function AmbulanceDetail({ w, l }: { w: number; l: number }) {
  const x0 = -w / 2
  const y0 = -l / 2
  return (
    <g>
      <path d={`M${x0 + 5} ${y0 + 26} L${x0 + 7} ${y0 + 14} L${-x0 - 7} ${y0 + 14} L${-x0 - 5} ${y0 + 26} Z`} fill="url(#glass)" />
      <rect x={x0 + 3} y={y0 + 30} width={w - 6} height={l - 34} rx={3} fill="#ffffff" stroke="#0000001a" />
      <rect x={x0 + 3} y={y0 + l * 0.55} width={w - 6} height={7} fill="#D62828" />
      <path d="M-4 -8h8v-8h8v8h8v8h-8v8h-8v-8h-8z" transform={`translate(-8 ${l * 0.05}) scale(0.7)`} fill="#D62828" />
      <rect x={x0 + 6} y={y0 + 29} width={(w - 12) / 2} height={5} rx={2} fill="#E0262B" className="lightbar-a" />
      <rect x={0} y={y0 + 29} width={(w - 12) / 2} height={5} rx={2} fill="#E0262B" className="lightbar-b" />
    </g>
  )
}

function BusDetail({ w, l }: { w: number; l: number }) {
  const x0 = -w / 2
  const y0 = -l / 2
  return (
    <g>
      <rect x={x0 + 3} y={y0 + 2} width={w - 6} height={18} rx={4} fill="#e2a704" />
      <rect x={x0 + 4} y={y0 + 21} width={w - 8} height={5} fill="#1b232d" />
      <rect x={x0 + 4} y={y0 + 28} width={w - 8} height={l - 34} rx={3} fill="#F7C21A" />
      {[0.25, 0.6].map((t) => (
        <rect key={t} x={-9} y={y0 + 28 + (l - 34) * t} width={18} height={14} rx={2} fill="#f5f1e3" stroke="#0002" />
      ))}
      <line x1={x0 + 2} y1={y0 + 28} x2={x0 + 2} y2={-y0 - 6} stroke="#111" strokeWidth="2" />
      <line x1={-x0 - 2} y1={y0 + 28} x2={-x0 - 2} y2={-y0 - 6} stroke="#111" strokeWidth="2" />
    </g>
  )
}

/** Gradients and filters shared by every vehicle. Render once per <svg>. */
export function VehicleDefs() {
  return (
    <>
      <linearGradient id="body-shade" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.38" />
        <stop offset="0.18" stopColor="#000" stopOpacity="0.05" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.12" />
        <stop offset="0.82" stopColor="#000" stopOpacity="0.08" />
        <stop offset="1" stopColor="#000" stopOpacity="0.42" />
      </linearGradient>
      <linearGradient id="body-light" x1="0" x2="0.4" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="roof-light" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
        <stop offset="0.6" stopColor="#fff" stopOpacity="0.02" />
        <stop offset="1" stopColor="#000" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id="glass" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#5a7189" />
        <stop offset="0.45" stopColor="#24303d" />
        <stop offset="1" stopColor="#141b23" />
      </linearGradient>
      <radialGradient id="brake-glow">
        <stop offset="0" stopColor="#ff2a2a" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ff2a2a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="amber-glow">
        <stop offset="0" stopColor="#ffb020" stopOpacity="0.7" />
        <stop offset="1" stopColor="#ffb020" stopOpacity="0" />
      </radialGradient>
      <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </>
  )
}
