/**
 * The architecture the site is drawn as: one notification request travelling
 * from a client to the provider that delivers it. Order in SYSTEM_NODES is the order a
 * request visits them.
 */

export type NodeId = 'client' | 'api' | 'kafka' | 'worker' | 'provider'

export type NodeKind = 'client' | 'service' | 'broker' | 'worker' | 'external'

/** sync: the caller waits for the answer. async: fire and forget through the broker. */
export type LinkMode = 'sync' | 'async'

export interface SystemNode {
  readonly id: NodeId
  readonly label: string
  readonly tech: string
  readonly kind: NodeKind
}

export interface SystemLink {
  readonly from: NodeId
  readonly to: NodeId
  readonly label: string
  readonly mode: LinkMode
}

export const SYSTEM_NODES: readonly SystemNode[] = [
  { id: 'client', label: 'Client', tech: 'web · mobile', kind: 'client' },
  { id: 'api', label: 'API', tech: 'Spring Boot', kind: 'service' },
  { id: 'kafka', label: 'Kafka', tech: 'notifications', kind: 'broker' },
  { id: 'worker', label: 'Worker', tech: 'consumer group', kind: 'worker' },
  { id: 'provider', label: 'Provider', tech: 'email · SMS · push', kind: 'external' },
]

export const SYSTEM_LINKS: readonly SystemLink[] = [
  { from: 'client', to: 'api', label: 'HTTP POST', mode: 'sync' },
  { from: 'api', to: 'kafka', label: 'via outbox', mode: 'async' },
  { from: 'kafka', to: 'worker', label: 'consume', mode: 'async' },
  { from: 'worker', to: 'provider', label: 'send', mode: 'sync' },
]

/**
 * Returns the links in the order a request travels them, or throws when the
 * links do not form one unbroken path through every node in SYSTEM_NODES order.
 */
export function requestPath(
  nodes: readonly SystemNode[],
  links: readonly SystemLink[],
): readonly SystemLink[] {
  if (links.length !== nodes.length - 1) {
    throw new Error(`Expected ${String(nodes.length - 1)} links, got ${String(links.length)}`)
  }

  return nodes.slice(1).map((node, index) => {
    const previous = nodes[index]
    const link = links.find((candidate) => candidate.to === node.id)
    if (previous === undefined || link?.from !== previous.id) {
      throw new Error(`No link from ${previous?.id ?? '?'} to ${node.id}`)
    }
    return link
  })
}

/** Plain-language version of the path, for screen readers and link previews. */
export function describePath(nodes: readonly SystemNode[], path: readonly SystemLink[]): string {
  const labelOf = (id: NodeId): string => nodes.find((node) => node.id === id)?.label ?? id
  const hops = path.map(
    (link) => `${labelOf(link.from)} to ${labelOf(link.to)} (${link.label}, ${link.mode})`,
  )
  return `${hops.join(', then ')}.`
}
