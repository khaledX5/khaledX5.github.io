/** The projects shown as case studies. Facts come from each project's own README. */

export type LinkKind = 'repo' | 'live' | 'store'

export interface ProjectLink {
  readonly kind: LinkKind
  readonly label: string
  readonly href: string
}

export interface Project {
  readonly id: string
  readonly name: string
  /** The kind of system the project is: backend, product, mobile client. */
  readonly layer: string
  readonly tagline: string
  readonly summary: string
  readonly problem: string
  readonly highlights: readonly string[]
  readonly stack: readonly string[]
  readonly links: readonly ProjectLink[]
  /** Extra context a reader should know, such as a private repository. */
  readonly note?: string
}

export const PROJECTS: readonly Project[] = [
  {
    id: 'notification-platform',
    name: 'Notification platform',
    layer: 'event-driven backend',
    tagline: 'One request in, one message out. Nothing lost, nothing sent twice.',
    summary:
      'Two Spring Boot services over Apache Kafka. The API accepts a request and answers at once; the worker sends the email, SMS or push message and reports back how it went.',
    problem:
      'Sending a notification is one line of code until something fails: the client times out and retries, the service crashes before the event reaches Kafka, the provider is down, or Kafka delivers the same event twice.',
    highlights: [
      'Transactional outbox: the notification and its event are saved in one MongoDB transaction, so a crash never loses an event.',
      'An Idempotency-Key reserved in Redis: a repeated request gets the first notification back, not a second one.',
      'Retry topics with a growing delay (2 s, 6 s, 18 s), then a dead-letter topic, while other messages keep flowing.',
      'The worker stores the result of every event, so a redelivered event repeats only the report, never the send.',
      'Rate limiting per recipient, and Testcontainers integration and end-to-end tests in CI.',
    ],
    stack: [
      'Java 21',
      'Spring Boot',
      'Apache Kafka',
      'MongoDB',
      'Redis',
      'Testcontainers',
      'Docker',
    ],
    links: [
      {
        kind: 'repo',
        label: 'Source on GitHub',
        href: 'https://github.com/khaledX5/java-notification-platform',
      },
    ],
  },
  {
    id: 'reeha-radar',
    name: 'REEHA RADAR',
    layer: 'full-stack product',
    tagline: 'A perfume search engine for Egypt that understands Arabic and English.',
    summary:
      'My own live product, which I designed, built and run. People describe a scent, like “oud and vanilla for men”, and the search reads the notes, brand and gender.',
    problem:
      'Shoppers in Egypt search in Arabic, Egyptian Arabic and English, and spell the same perfume many different ways. Plain keyword search finds nothing.',
    highlights: [
      'Fuzzy search across three ways of writing, on PostgreSQL with pg_trgm.',
      'More than 1,600 perfumes, 160 brands and 400 notes, each with an Arabic and an English page.',
      'An admin panel with an audit log for every change.',
      'Docker deploys from GitHub Actions to a VPS behind Cloudflare, with technical SEO and Playwright tests.',
    ],
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Docker', 'Cloudflare'],
    links: [{ kind: 'live', label: 'Open reeharadar.com', href: 'https://reeharadar.com/en' }],
    note: 'The source is private because the product is live.',
  },
  {
    id: 'domino-score-tracker',
    name: 'Domino score tracker',
    layer: 'mobile client',
    tagline: 'An offline Android app for real domino tables, live on Google Play.',
    summary:
      'Players type each round and the app keeps the score, the ranking and the history, with no account and no network.',
    problem:
      'Paper score sheets get lost and mistakes start arguments. Phones get locked, killed or run out of battery in the middle of a game.',
    highlights: [
      'Live KING and KOOZ ranking while the scores come in.',
      'Every tap is saved, so a killed app resumes the exact game.',
      'History and statistics for each player count, in Arabic and English.',
      'Clean architecture across modules with Hilt, and unit and Robolectric UI tests in CI.',
    ],
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'Hilt', 'Coroutines'],
    links: [
      {
        kind: 'store',
        label: 'Get it on Google Play',
        href: 'https://play.google.com/store/apps/details?id=io.github.khaledx5.dominoscore',
      },
      {
        kind: 'repo',
        label: 'Source on GitHub',
        href: 'https://github.com/khaledX5/kotlin-domino-score-tracker',
      },
    ],
  },
  {
    id: 'billing-engine',
    name: 'Subscription billing engine',
    layer: 'domain-driven backend',
    tagline: 'Plans, subscriptions and invoices with explicit states and idempotent billing.',
    summary:
      'A NestJS backend that manages SaaS plans, the subscription lifecycle, invoices for each period and payment outcomes.',
    problem:
      'Billing bugs cost real money: a renewal that runs twice charges twice, a month-end date drifts, and a price change rewrites old invoices.',
    highlights: [
      'An explicit state machine for ACTIVE, PAST_DUE, CANCELED and EXPIRED subscriptions.',
      'Idempotent renewals: one invoice per subscription and period, and safe recovery from partial failures.',
      'Price snapshots, so every invoice keeps the price it was billed at.',
      'Calendar-correct billing periods in UTC, with month-end and leap-year rules written down and tested.',
    ],
    stack: ['TypeScript', 'NestJS', 'Node.js'],
    links: [
      {
        kind: 'repo',
        label: 'Source on GitHub',
        href: 'https://github.com/khaledX5/typescript-subscription-billing-engine',
      },
    ],
    note: 'Payments are simulated by a fake gateway; the focus is the domain model.',
  },
]
