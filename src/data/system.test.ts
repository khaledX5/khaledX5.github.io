import { describe, expect, it } from 'vitest'
import { requestPath, SYSTEM_LINKS, SYSTEM_NODES, type SystemLink } from './system.ts'

describe('system data', () => {
  it('gives every node a unique id', () => {
    const ids = SYSTEM_NODES.map((node) => node.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('connects the nodes into one path from client to provider', () => {
    const path = requestPath(SYSTEM_NODES, SYSTEM_LINKS)

    expect(path.map((link) => `${link.from}>${link.to}`)).toEqual([
      'client>api',
      'api>kafka',
      'kafka>worker',
      'worker>provider',
    ])
  })

  it('marks only the broker hops as asynchronous', () => {
    const asyncHops = SYSTEM_LINKS.filter((link) => link.mode === 'async').map((link) => link.to)

    expect(asyncHops).toEqual(['kafka', 'worker'])
  })

  it('rejects links that skip a node', () => {
    const broken: SystemLink[] = [
      { from: 'client', to: 'api', label: 'a', mode: 'sync' },
      { from: 'api', to: 'worker', label: 'b', mode: 'async' },
      { from: 'worker', to: 'provider', label: 'c', mode: 'sync' },
      { from: 'kafka', to: 'kafka', label: 'd', mode: 'async' },
    ]

    expect(() => requestPath(SYSTEM_NODES, broken)).toThrow('No link from api to kafka')
  })

  it('rejects a path with missing links', () => {
    expect(() => requestPath(SYSTEM_NODES, SYSTEM_LINKS.slice(1))).toThrow('Expected 4 links')
  })
})
