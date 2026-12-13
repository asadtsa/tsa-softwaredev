// Top-down pedestrian, facing up (-y). Legs swing while walking.
export function Pedestrian({ shirt, walking }: { shirt: string; walking: boolean }) {
  return (
    <g className={walking ? 'ped walking' : 'ped'}>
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
