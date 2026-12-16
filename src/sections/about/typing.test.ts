import { describe, expect, it } from 'vitest'
import type { TerminalEntry } from '../../data/whoami.ts'
import { ENTER_MS, KEY_MS, OUTPUT_MS, typingFrames, visibleEntries } from './typing.ts'

const ENTRIES: readonly TerminalEntry[] = [
  { command: 'ls', output: ['a  b'] },
  { command: 'pwd', output: ['/home'] },
]

describe('typingFrames', () => {
  it('types each command one key at a time, then prints its output', () => {
    const frames = typingFrames(ENTRIES)

    expect(frames.slice(0, 4)).toEqual([
      { entry: 0, chars: 0, outputShown: false, holdMs: KEY_MS },
      { entry: 0, chars: 1, outputShown: false, holdMs: KEY_MS },
      { entry: 0, chars: 2, outputShown: false, holdMs: ENTER_MS },
      { entry: 0, chars: 2, outputShown: true, holdMs: OUTPUT_MS },
    ])
    expect(frames).toHaveLength(3 + 1 + 4 + 1)
  })
})

describe('visibleEntries', () => {
  it('shows finished entries whole and the current one as far as it is typed', () => {
    const shown = visibleEntries(ENTRIES, {
      entry: 1,
      chars: 1,
      outputShown: false,
      holdMs: KEY_MS,
    })

    expect(shown).toEqual([
      { command: 'ls', output: ['a  b'], typing: false },
      { command: 'p', output: [], typing: true },
    ])
  })

  it('shows everything once typing is over', () => {
    const shown = visibleEntries(ENTRIES, null)

    expect(shown.map((entry) => entry.command)).toEqual(['ls', 'pwd'])
    expect(shown.every((entry) => !entry.typing)).toBe(true)
  })
})
