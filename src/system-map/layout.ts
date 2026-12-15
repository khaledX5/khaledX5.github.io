/**
 * Pure geometry for the system map. Everything is in SVG viewBox units, so the
 * drawing scales with its container and the math can be tested without a DOM.
 */

export type Orientation = 'horizontal' | 'vertical'

/** Link `linkIndex` runs from node `linkIndex` to node `linkIndex + 1`. */
export function linkTouchesNode(linkIndex: number, nodeIndex: number): boolean {
  return linkIndex === nodeIndex || linkIndex === nodeIndex - 1
}

export interface Box {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export interface Segment {
  readonly x1: number
  readonly y1: number
  readonly x2: number
  readonly y2: number
  readonly length: number
  /** Where the link's label is anchored. */
  readonly labelX: number
  readonly labelY: number
}

export interface MapLayout {
  readonly orientation: Orientation
  readonly width: number
  readonly height: number
  readonly nodes: readonly Box[]
  readonly links: readonly Segment[]
}

interface Spec {
  readonly nodeWidth: number
  readonly nodeHeight: number
  readonly padding: number
  /** Distance between the start of one node and the start of the next. */
  readonly step: number
  /** Space left between a link's end and the node it points at, for the arrow head. */
  readonly arrowGap: number
}

export const HORIZONTAL: Spec = {
  nodeWidth: 128,
  nodeHeight: 88,
  padding: 8,
  step: 208,
  arrowGap: 6,
}

export const VERTICAL: Spec = {
  nodeWidth: 232,
  nodeHeight: 76,
  padding: 8,
  step: 140,
  arrowGap: 6,
}

const LINK_LABEL_OFFSET = 14

export function layoutMap(nodeCount: number, orientation: Orientation): MapLayout {
  if (!Number.isInteger(nodeCount) || nodeCount < 2) {
    throw new RangeError(`A map needs at least 2 nodes, got ${String(nodeCount)}`)
  }

  const spec = orientation === 'horizontal' ? HORIZONTAL : VERTICAL
  const length = spec.padding * 2 + spec.step * (nodeCount - 1)

  const boxAt = (index: number): Box => {
    const along = spec.padding + spec.step * index
    return orientation === 'horizontal'
      ? { x: along, y: spec.padding, width: spec.nodeWidth, height: spec.nodeHeight }
      : { x: spec.padding, y: along, width: spec.nodeWidth, height: spec.nodeHeight }
  }

  const nodes = Array.from({ length: nodeCount }, (_, index) => boxAt(index))
  const links = Array.from({ length: nodeCount - 1 }, (_, index) =>
    connect(boxAt(index), boxAt(index + 1), orientation, spec.arrowGap),
  )

  return orientation === 'horizontal'
    ? {
        orientation,
        width: length + spec.nodeWidth,
        height: spec.nodeHeight + spec.padding * 2,
        nodes,
        links,
      }
    : {
        orientation,
        width: spec.nodeWidth + spec.padding * 2,
        height: length + spec.nodeHeight,
        nodes,
        links,
      }
}

function connect(from: Box, to: Box, orientation: Orientation, arrowGap: number): Segment {
  if (orientation === 'horizontal') {
    const y = from.y + from.height / 2
    const x1 = from.x + from.width
    const x2 = to.x - arrowGap
    return {
      x1,
      y1: y,
      x2,
      y2: y,
      length: x2 - x1,
      labelX: (x1 + x2) / 2,
      labelY: y - LINK_LABEL_OFFSET,
    }
  }

  const x = from.x + from.width / 2
  const y1 = from.y + from.height
  const y2 = to.y - arrowGap
  return {
    x1: x,
    y1,
    x2: x,
    y2,
    length: y2 - y1,
    labelX: x + LINK_LABEL_OFFSET,
    labelY: (y1 + y2) / 2,
  }
}
