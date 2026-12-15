import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { describePath, requestPath, SYSTEM_LINKS, SYSTEM_NODES } from '../data/system.ts'
import { useInView } from '../motion/useInView.ts'
import { useReducedMotion } from '../motion/useReducedMotion.ts'
import { layoutMap, type Orientation } from './layout.ts'
import { packetAt } from './packet.ts'

interface SystemMapProps {
  readonly orientation?: Orientation
}

const PATH = requestPath(SYSTEM_NODES, SYSTEM_LINKS)

const DESCRIPTION = describePath(SYSTEM_NODES, PATH)

const PACKET_RADIUS = 6

export function SystemMap({ orientation = 'horizontal' }: SystemMapProps) {
  // useId output can hold characters that break url(#...) references, so keep it to safe ones.
  const id = `map${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const arrowId = `${id}-arrow`
  const glowId = `${id}-glow`

  const layout = useMemo(() => layoutMap(SYSTEM_NODES.length, orientation), [orientation])
  const svgRef = useRef<SVGSVGElement>(null)
  const packetRef = useRef<SVGGElement>(null)
  const elapsedRef = useRef(0)
  const reducedMotion = useReducedMotion()
  const inView = useInView(svgRef)
  const [activeNode, setActiveNode] = useState<number | null>(null)

  const animating = !reducedMotion && inView
  const rest = packetAt(0, layout.links)

  useEffect(() => {
    if (!animating) return

    let frame = 0
    const startedAt = performance.now() - elapsedRef.current

    const tick = (now: number) => {
      elapsedRef.current = now - startedAt
      const packet = packetAt(elapsedRef.current, layout.links)
      packetRef.current?.setAttribute(
        'transform',
        `translate(${String(packet.x)} ${String(packet.y)})`,
      )
      packetRef.current?.setAttribute('opacity', packet.visible ? '1' : '0')
      setActiveNode(packet.node)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [animating, layout])

  const highlighted = animating ? activeNode : null

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${String(layout.width)} ${String(layout.height)}`}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      className="h-auto w-full overflow-visible"
      data-orientation={orientation}
      data-animating={animating}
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
        <radialGradient id={glowId}>
          <stop offset="0%" stopOpacity={0.55} className="[stop-color:var(--color-signal)]" />
          <stop offset="100%" stopOpacity={0} className="[stop-color:var(--color-signal)]" />
        </radialGradient>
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
            data-active={highlighted === index}
            transform={`translate(${String(box.x)} ${String(box.y)})`}
            className="group"
          >
            <rect
              width={box.width}
              height={box.height}
              rx={12}
              strokeWidth={1}
              className="fill-panel stroke-line transition-[stroke] duration-200 group-data-[active=true]:stroke-accent-hi"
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

      <g
        ref={packetRef}
        data-packet=""
        transform={`translate(${String(rest.x)} ${String(rest.y)})`}
        className="transition-opacity duration-200"
      >
        <circle r={PACKET_RADIUS * 3} fill={`url(#${glowId})`} />
        <circle r={PACKET_RADIUS} className="fill-signal" />
      </g>
    </svg>
  )
}
