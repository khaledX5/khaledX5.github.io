import type { TerminalEntry } from '../../data/whoami.ts'

/** One still of the terminal while it types: entries before `entry` are complete. */
export interface TypingFrame {
  readonly entry: number
  /** How much of the entry's command is typed. */
  readonly chars: number
  readonly outputShown: boolean
  /** How long this frame stays on screen before the next one. */
  readonly holdMs: number
}

export const KEY_MS = 55
export const ENTER_MS = 260
export const OUTPUT_MS = 420

/**
 * Every frame of the typing, in order: each command one key at a time, then its
 * output at once, like a shell prints it. The terminal shows all of it after the last frame.
 */
export function typingFrames(entries: readonly TerminalEntry[]): readonly TypingFrame[] {
  return entries.flatMap((entry, index) => [
    ...Array.from({ length: entry.command.length + 1 }, (_, chars) => ({
      entry: index,
      chars,
      outputShown: false,
      holdMs: chars === entry.command.length ? ENTER_MS : KEY_MS,
    })),
    { entry: index, chars: entry.command.length, outputShown: true, holdMs: OUTPUT_MS },
  ])
}

export interface VisibleEntry {
  readonly command: string
  readonly output: readonly string[]
  /** The cursor sits at the end of this command. */
  readonly typing: boolean
}

/** What the terminal shows at `frame`; `null` means finished, so everything shows. */
export function visibleEntries(
  entries: readonly TerminalEntry[],
  frame: TypingFrame | null,
): readonly VisibleEntry[] {
  if (frame === null) {
    return entries.map((entry) => ({ ...entry, typing: false }))
  }
  return entries.slice(0, frame.entry + 1).map((entry, index) => {
    if (index < frame.entry) return { ...entry, typing: false }
    return {
      command: entry.command.slice(0, frame.chars),
      output: frame.outputShown ? entry.output : [],
      typing: !frame.outputShown,
    }
  })
}
