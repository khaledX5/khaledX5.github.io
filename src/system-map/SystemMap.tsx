import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { stepAnchor } from '../data/journey.ts'
import { describePath, requestPath, SYSTEM_LINKS, SYSTEM_NODES } from '../data/system.ts'
import { useInView } from '../motion/useInView.ts'
import { useReducedMotion } from '../motion/useReducedMotion.ts'
import { layoutMap, linkTouchesNode, NODE_TEXT, type Orientation } from './layout.ts'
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
  // The service under the pointer or keyboard focus.
  const [pointedNode, setPointedNode] = useState<number | null>(null)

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
      role="group"
      aria-labelledby={titleId}
      aria-describedby={descId}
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
          <g
            key={`${link.from}-${link.to}`}
            data-link={`${link.from}-${link.to}`}
            data-highlight={pointedNode !== null && linkTouchesNode(index, pointedNode)}
            aria-hidden="true"
            className="group/link"
          >
            <line
              x1={segment.x1}
              y1={segment.y1}
              x2={segment.x2}
              y2={segment.y2}
              strokeWidth={1.5}
              strokeDasharray={link.mode === 'async' ? '5 5' : undefined}
              markerEnd={`url(#${arrowId})`}
              className="stroke-line-strong transition-[stroke] duration-200 group-data-[highlight=true]/link:stroke-accent-hi"
            />
            <text
              x={segment.labelX}
              y={segment.labelY}
              textAnchor={orientation === 'horizontal' ? 'middle' : 'start'}
              dominantBaseline={orientation === 'horizontal' ? 'auto' : 'middle'}
              fontSize={12}
              className="fill-text-muted font-mono transition-[fill] duration-200 group-data-[highlight=true]/link:fill-text"
            >
              {link.label}
            </text>
          </g>
        )
      })}

      {SYSTEM_NODES.map((node, index) => {
        const box = layout.nodes[index]
        if (box === undefined) return null
        const pointed = pointedNode === index
        return (
          <a
            key={node.id}
            href={`#${stepAnchor(node.id)}`}
            data-node={node.id}
            data-active={highlighted === index}
            data-highlight={pointed}
            onPointerEnter={() => {
              setPointedNode(index)
            }}
            onPointerLeave={() => {
              setPointedNode((current) => (current === index ? null : current))
            }}
            onFocus={() => {
              setPointedNode(index)
            }}
            onBlur={() => {
              setPointedNode((current) => (current === index ? null : current))
            }}
            className="group cursor-pointer outline-none"
          >
            <g transform={`translate(${String(box.x)} ${String(box.y)})`}>
              <rect
                x={-5}
                y={-5}
                width={box.width + 10}
                height={box.height + 10}
                rx={16}
                strokeWidth={6}
                className="fill-none stroke-accent/0 transition-[stroke] duration-200 group-focus-visible:stroke-accent-hi/60 group-data-[highlight=true]:stroke-accent/25"
              />
              <rect
                width={box.width}
                height={box.height}
                rx={12}
                strokeWidth={1}
                className="fill-panel stroke-line transition-[stroke] duration-200 group-data-[active=true]:stroke-accent-hi group-data-[highlight=true]:stroke-accent-hi"
              />
              <text
                x={NODE_TEXT.inset}
                y={NODE_TEXT.numberBaseline}
                fontSize={NODE_TEXT.numberSize}
                aria-hidden="true"
                className="fill-signal font-mono"
              >
                {String(index + 1).padStart(2, '0')}
              </text>
              {/* One text, so the link's name reads "Kafka notifications" with a space. */}
              <text x={NODE_TEXT.inset}>
                <tspan
                  y={NODE_TEXT.labelBaseline}
                  fontSize={NODE_TEXT.labelSize}
                  fontWeight={600}
                  className="fill-text font-sans"
                >
                  {node.label}
                </tspan>{' '}
                <tspan
                  x={NODE_TEXT.inset}
                  y={NODE_TEXT.techBaseline}
                  fontSize={NODE_TEXT.techSize}
                  className="fill-text-muted font-mono"
                >
                  {node.tech}
                </tspan>
              </text>
            </g>
          </a>
        )
      })}

      <g
        ref={packetRef}
        aria-hidden="true"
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
