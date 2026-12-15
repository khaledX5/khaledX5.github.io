import type { NodeId } from './system.ts'

/** Statuses a notification moves through; it never goes back. */
export type NotificationStatus = 'QUEUED' | 'DELIVERED' | 'FAILED'

export interface JourneyStep {
  readonly id: string
  /** The service the request is in during this step. */
  readonly at: NodeId
  readonly title: string
  readonly body: string
  /** What the step would print in a terminal. */
  readonly log: string
  /** The notification's status after this step, when the step changes it. */
  readonly status?: NotificationStatus
}

/** The happy path of one notification, as the notification platform handles it. */
export const HAPPY_PATH: readonly JourneyStep[] = [
  {
    id: 'request',
    at: 'client',
    title: 'The client asks once, with a key',
    body: 'The client sends POST /api/v1/notifications with an Idempotency-Key. If it times out and asks again with the same key, it gets the first notification back instead of a second email.',
    log: 'POST /api/v1/notifications  Idempotency-Key: order-1042-shipped',
  },
  {
    id: 'transaction',
    at: 'api',
    title: 'One transaction, then an answer',
    body: 'The API saves the notification and an outbox entry in one MongoDB transaction and answers 201 Created. Kafka is not involved yet, so a broker outage cannot fail the request.',
    log: '201 Created  status=QUEUED  outbox=pending',
    status: 'QUEUED',
  },
  {
    id: 'relay',
    at: 'kafka',
    title: 'The outbox relay publishes',
    body: 'A relay claims the outbox entry, publishes NotificationRequested to Kafka and marks the entry as published. A crash in between only means the event is published again, never lost.',
    log: 'publish NotificationRequested -> notifications.requested',
  },
  {
    id: 'checks',
    at: 'worker',
    title: 'The worker checks before it sends',
    body: 'Has this event been handled already? Is the recipient over the rate limit? Redis answers both, so a redelivered event is never sent twice.',
    log: 'dedupe=new  rate-limit=ok',
  },
  {
    id: 'send',
    at: 'provider',
    title: 'The message goes out',
    body: 'The sender for the channel hands the message to the email, SMS or push provider.',
    log: 'send email -> provider 250 OK',
  },
  {
    id: 'delivered',
    at: 'api',
    title: 'The result comes back',
    body: 'The worker publishes DeliveryStatusChanged. The API marks the notification as delivered, and the next GET says so.',
    log: 'DeliveryStatusChanged -> status=DELIVERED',
    status: 'DELIVERED',
  },
]

/** The status shown after `stepIndex`: the last status any step up to it set, if any. */
export function statusAt(
  steps: readonly JourneyStep[],
  stepIndex: number,
): NotificationStatus | null {
  let status: NotificationStatus | null = null
  for (const step of steps.slice(0, stepIndex + 1)) {
    status = step.status ?? status
  }
  return status
}
