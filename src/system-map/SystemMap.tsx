import { useId } from 'react'
import { describePath, requestPath, SYSTEM_LINKS, SYSTEM_NODES } from '../data/system.ts'
import { layoutMap, type Orientation } from './layout.ts'

interface SystemMapProps {
  readonly orientation?: Orientation
}

const PATH = requestPath(SYSTEM_NODES, SYSTEM_LINKS)

const DESCRIPTION = describePath(SYSTEM_NODES, PATH)

export function SystemMap({ orientation = 'horizontal' }: SystemMapProps) {
  // useId output can hold characters that break url(#...) references, so keep it to safe ones.
  const id = `map${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const arrowId = `${id}-arrow`
  const layout = layoutMap(SYSTEM_NODES.length, orientation)

  return (
    <svg
      viewBox={`0 0 ${String(layout.width)} ${String(layout.height)}`}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      className="h-auto w-full overflow-visible"
      data-orientation={orientation}
    >
      <title id={titleId}>Path of one notification request</title>
      <desc id={descId}>{DESCRIPTION}</desc>

      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L8 4 L0 8 z" className="fill-line-strong" />
        </marker>
      </defs>

      {PATH.map((link, index) => {
        const segment = layout.links[index]
        if (segment === undefined) return null
        return (
          <g key={`${link.from}-${link.to}`} data-link={`${link.from}-${link.to}`}>
            <line
              x1={segment.x1}
              y1={segment.y1}
              x2={segment.x2}
              y2={segment.y2}
              strokeWidth={1.5}
              strokeDasharray={link.mode === 'async' ? '5 5' : undefined}
              markerEnd={`url(#${arrowId})`}
              className="stroke-line-strong"
            />
            <text
              x={segment.labelX}
              y={segment.labelY}
              textAnchor={orientation === 'horizontal' ? 'middle' : 'start'}
              dominantBaseline={orientation === 'horizontal' ? 'auto' : 'middle'}
              fontSize={12}
              className="fill-text-muted font-mono"
            >
              {link.label}
            </text>
          </g>
        )
      })}

      {SYSTEM_NODES.map((node, index) => {
        const box = layout.nodes[index]
        if (box === undefined) return null
        return (
          <g
            key={node.id}
            data-node={node.id}
            transform={`translate(${String(box.x)} ${String(box.y)})`}
          >
            <rect
              width={box.width}
              height={box.height}
              rx={12}
              strokeWidth={1}
              className="fill-panel stroke-line"
            />
            <text x={16} y={26} fontSize={11} className="fill-signal font-mono">
              {String(index + 1).padStart(2, '0')}
            </text>
            <text x={16} y={52} fontSize={20} fontWeight={600} className="fill-text font-sans">
              {node.label}
            </text>
            <text x={16} y={72} fontSize={12} className="fill-text-muted font-mono">
              {node.tech}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
