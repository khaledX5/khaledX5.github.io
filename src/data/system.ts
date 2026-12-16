/**
 * The services one notification request passes through, from the client to the
 * provider that delivers it. Order in SYSTEM_NODES is the order a request visits them.
 */

export type NodeId = 'client' | 'api' | 'kafka' | 'worker' | 'provider'

export interface SystemNode {
  readonly id: NodeId
  readonly label: string
  readonly tech: string
}

export const SYSTEM_NODES: readonly SystemNode[] = [
  { id: 'client', label: 'Client', tech: 'web · mobile' },
  { id: 'api', label: 'API', tech: 'Spring Boot' },
  { id: 'kafka', label: 'Kafka', tech: 'notifications' },
  { id: 'worker', label: 'Worker', tech: 'consumer group' },
  { id: 'provider', label: 'Provider', tech: 'email · SMS · push' },
]
