import { describe, expect, it } from 'vitest'
import { HORIZONTAL, layoutMap, linkTouchesNode, VERTICAL } from './layout.ts'

describe('layoutMap', () => {
  it('places nodes left to right one step apart when horizontal', () => {
    const layout = layoutMap(3, 'horizontal')

    expect(layout.nodes.map((box) => box.x)).toEqual([
      8,
      8 + HORIZONTAL.step,
      8 + 2 * HORIZONTAL.step,
    ])
    expect(new Set(layout.nodes.map((box) => box.y)).size).toBe(1)
  })

  it('sizes the drawing to fit the last node plus padding', () => {
    const layout = layoutMap(5, 'horizontal')
    const last = layout.nodes.at(-1)

    expect(last).toBeDefined()
    expect(layout.width).toBe((last?.x ?? 0) + HORIZONTAL.nodeWidth + HORIZONTAL.padding)
    expect(layout.height).toBe(HORIZONTAL.nodeHeight + 2 * HORIZONTAL.padding)
  })

  it('runs each link from one node edge to just before the next', () => {
    const layout = layoutMap(2, 'horizontal')
    const [from, to] = layout.nodes
    const [link] = layout.links

    expect(link?.x1).toBe((from?.x ?? 0) + HORIZONTAL.nodeWidth)
    expect(link?.x2).toBe((to?.x ?? 0) - HORIZONTAL.arrowGap)
    expect(link?.y1).toBe((from?.y ?? 0) + HORIZONTAL.nodeHeight / 2)
    expect(link?.length).toBe(HORIZONTAL.step - HORIZONTAL.nodeWidth - HORIZONTAL.arrowGap)
  })

  it('stacks nodes top to bottom when vertical', () => {
    const layout = layoutMap(5, 'vertical')

    expect(layout.nodes.map((box) => box.y)).toEqual(
      [0, 1, 2, 3, 4].map((i) => 8 + i * VERTICAL.step),
    )
    expect(layout.width).toBe(VERTICAL.nodeWidth + 2 * VERTICAL.padding)
    expect(layout.links.every((link) => link.x1 === link.x2 && link.length > 0)).toBe(true)
  })

  it('has one link fewer than nodes', () => {
    expect(layoutMap(5, 'horizontal').links).toHaveLength(4)
  })

  it.each([0, 1, 2.5])('rejects %s nodes', (count) => {
    expect(() => layoutMap(count, 'horizontal')).toThrow(RangeError)
  })
})

describe('linkTouchesNode', () => {
  it('matches the link into a node and the link out of it', () => {
    const touching = [0, 1, 2, 3].filter((link) => linkTouchesNode(link, 2))

    expect(touching).toEqual([1, 2])
  })

  it('gives the first and last node one link each', () => {
    expect([0, 1, 2, 3].filter((link) => linkTouchesNode(link, 0))).toEqual([0])
    expect([0, 1, 2, 3].filter((link) => linkTouchesNode(link, 4))).toEqual([3])
  })
})
