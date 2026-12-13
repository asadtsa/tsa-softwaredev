// Top-down pedestrian, facing up (-y). Legs swing while walking.
export function Pedestrian({ shirt, walking, kind = 'adult' }: { shirt: string; walking: boolean; kind?: 'adult' | 'child' | 'ball' }) {
  if (kind === 'ball') {
    return (
      <g>
        <ellipse cx={3} cy={4} rx={7} ry={5} fill="#000" opacity="0.3" filter="url(#soft-shadow)" />
        <circle r={8} fill="#E63946" />
        <path d="M-6 -1.5Q0 2 6 -1.5" stroke="#fff" strokeWidth="1.8" fill="none" />
        <circle cx={-2} cy={-2.5} r={1.6} fill="#fff" opacity="0.5" />
      </g>
    )
  }
  return (
    <g className={walking ? 'ped walking' : 'ped'} transform={kind === 'child' ? 'scale(1.05)' : 'scale(1.4)'}>
      {kind === 'child' && <rect x={-6} y={3} width={12} height={7} rx={2} fill="#F2B705" />}
      <ellipse cx={4} cy={6} rx={10} ry={7} fill="#000" opacity="0.3" filter="url(#soft-shadow)" />
      <g className="legs">
        <rect className="leg-a" x={-5} y={-2} width={4} height={10} rx={2} fill="#2d3340" />
        <rect className="leg-b" x={1} y={-2} width={4} height={10} rx={2} fill="#2d3340" />
      </g>
      <ellipse cx={0} cy={0} rx={9} ry={5.5} fill={shirt} />
      <ellipse cx={-8} cy={0.5} rx={2.4} ry={3} fill="#c99a78" />
      <ellipse cx={8} cy={0.5} rx={2.4} ry={3} fill="#c99a78" />
      <circle cx={0} cy={-0.5} r={4.6} fill="#3b2a20" />
      <circle cx={-1} cy={-1.6} r={1.6} fill="#ffffff" opacity="0.15" />
    </g>
  )
}
