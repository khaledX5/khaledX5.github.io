import { describe, expect, it } from 'vitest'
import { requestPath, SYSTEM_LINKS, SYSTEM_NODES } from '../data/system.ts'
import {
  HORIZONTAL,
  layoutMap,
  monoTextWidth,
  NODE_TEXT,
  VERTICAL,
  type Orientation,
} from './layout.ts'

const ORIENTATIONS: readonly Orientation[] = ['horizontal', 'vertical']
const PATH = requestPath(SYSTEM_NODES, SYSTEM_LINKS)
/** Room a link label keeps from the boxes on either side. */
const LABEL_MARGIN = 6
/** Room under the last line for descenders (g, p, y). */
const DESCENDER_ROOM = 8

describe('the map leaves room for its text', () => {
  it.each(ORIENTATIONS)('fits every service tech line inside its box (%s)', (orientation) => {
    const spec = orientation === 'horizontal' ? HORIZONTAL : VERTICAL

    for (const node of SYSTEM_NODES) {
      const needed = NODE_TEXT.inset * 2 + monoTextWidth(node.tech, NODE_TEXT.techSize)
      expect(needed, `"${node.tech}" in ${orientation}`).toBeLessThanOrEqual(spec.nodeWidth)
    }
  })

  it.each(ORIENTATIONS)('keeps the last line clear of the bottom edge (%s)', (orientation) => {
    const spec = orientation === 'horizontal' ? HORIZONTAL : VERTICAL

    expect(NODE_TEXT.techBaseline + DESCENDER_ROOM).toBeLessThanOrEqual(spec.nodeHeight)
  })

  it('fits every link label between the boxes it joins when horizontal', () => {
    const layout = layoutMap(SYSTEM_NODES.length, 'horizontal')

    PATH.forEach((link, index) => {
      const needed = monoTextWidth(link.label, NODE_TEXT.techSize) + LABEL_MARGIN * 2
      expect(needed, `"${link.label}"`).toBeLessThanOrEqual(layout.links[index]?.length ?? 0)
    })
  })
})

describe('monoTextWidth', () => {
  it('measures Geist Mono at 0.6 em per character', () => {
    expect(monoTextWidth('abcde', 12)).toBe(36)
  })
})
