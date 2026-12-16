import { PROFILE } from './profile.ts'

/** One command typed into the about terminal and what it prints. */
export interface TerminalEntry {
  readonly command: string
  readonly output: readonly string[]
}

/** The about terminal, top to bottom. Facts only: each line matches the CV. */
export const WHOAMI: readonly TerminalEntry[] = [
  {
    command: 'whoami',
    output: [`${PROFILE.name} · ${PROFILE.role.toLowerCase()}`, `${PROFILE.location} · remote`],
  },
  {
    command: 'cat now.txt',
    output: ['Spring Boot microservices at Miovision,', 'on Kafka, MongoDB and Redis.'],
  },
  {
    command: 'ls stack/',
    output: ['java  spring-boot  kafka  redis  mongodb', 'typescript  node  docker  aws'],
  },
  {
    command: 'uptime',
    output: ['shipping to production since Nov 2016'],
  },
  {
    command: 'cat open-to.txt',
    output: ['senior backend roles · remote or in Europe'],
  },
]
