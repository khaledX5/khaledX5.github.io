# Design notes

Working notes for the look and motion of this site. Tokens live in
[`src/styles/tokens.css`](src/styles/tokens.css); this file explains them.

## Direction: Night Ops

The site is a live system. One request travels a small architecture
(client, API, Kafka, worker, delivery provider) as the visitor scrolls, and the
owner's own career is drawn the same way, as a trace. The look is an observability screen at night: deep navy,
quiet lines, one amber request that is always the brightest thing on screen.

Why it fits: the work being shown is backend architecture, which is usually
invisible. Watching a message move, retry and land explains it faster than any
paragraph. The navy and blue are the same as the Codenta channel, so the
videos, the reels and this site read as one brand.

Directions explored and set aside:

- **Drafting Table**: a light engineering drawing on paper, vermillion accent.
  Very readable, but it disconnects the site from the channel's brand.
- **Kinetic Swiss**: huge condensed type that stretches on scroll. Strong, but
  it says "designer" louder than "backend engineer".

## Colour

| Token         | Value     | Use                                   | Contrast on surface |
| ------------- | --------- | ------------------------------------- | ------------------- |
| `bg`          | `#000A1C` | page background                       |                     |
| `surface`     | `#000F28` | main panels                           |                     |
| `panel`       | `#071B3A` | service nodes, cards                  |                     |
| `line`        | `#1C3358` | dividers, idle links                  | decorative          |
| `line-strong` | `#2A4470` | borders, arrows                       | decorative          |
| `text`        | `#E8EEF6` | body and headings                     | 16.4                |
| `text-muted`  | `#8FA3BF` | secondary text, labels                | 7.4 (6.7 on panel)  |
| `accent`      | `#028BEB` | links, active service, primary button | 5.4 (4.8 on panel)  |
| `accent-hi`   | `#3AA8F5` | focus ring, hover                     | 7.4                 |
| `signal`      | `#F2B544` | what is live: the request, the cursor | 10.4                |
| `ok`          | `#3DD68C` | delivered                             | 10.2                |
| `fail`        | `#F2665A` | retry, dead letter                    | 6.2                 |

Every text pair passes WCAG AA. Navy text on `accent` (5.4) and on `signal`
(10.4) is allowed for filled buttons and badges.

## Type

- **Geist** for everything readable, **Geist Mono** for labels, traces and code.
  Both OFL-1.1, self-hosted, Latin subsets load first through `unicode-range`.
- Scale: 12 label · 14 small · 16 body · 18 lead · 22 · 28 · 40 · 56, and a
  fluid display size from 44 to 76 px.
- Display headings track at −0.04em; mono labels at +0.06em.

## Space and layout

- 4 px base: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Grid: 4 columns with 16 px margins on phones, 8 columns with 32 px on
  tablets, 12 columns with 24 px gutters and 64 px margins from 1024 px.
  Content stops at 1200 px.
- Radius: 6 chips · 10 buttons · 12 service nodes · 20 panels.

## Motion

- Durations: 120 ms press · 200 ms hover · 320 ms reveal · 600 ms page-level
  transition.
- Easing: `ease-out` (`cubic-bezier(.2,.8,.2,1)`) for things arriving,
  `ease-traffic` (`cubic-bezier(.6,0,.4,1)`) for packets, so they accelerate
  out of a service and settle into the next one like real traffic.
- Motion always explains the system: a packet moves because a message moves.
  Nothing loops or floats just to look busy.
- Case studies open with a View Transition: the card's panel grows into the
  dialog and shrinks back on close. The snapshots keep their real size and
  hand over with a short fade, so text never stretches.
- The about terminal types its session once, when it scrolls into view: each
  command one key at a time, its output at once, like a shell. The finished
  session is in the HTML and holds the box at its final height, so nothing
  below it moves. One already on screen at load is left as it is.
- Career spans grow from their start month as each row scrolls in. A span that
  is still running ends in a softly pulsing amber dot.
- The hero portrait is the owner as a 3D character standing out of a monitoring
  panel. With a mouse, the panel, the character and the location tag turn
  together to face the pointer (at most 8°), and their different depths make it
  read as 3D. It moves only when the visitor moves; touch screens and reduced
  motion get it facing the front. AVIF and WebP, 400 and 796 px wide, from
  `public/portrait/`. On phones it sits above the headline, so the first
  screen shows a whole face.
- The contact panel has the same character waving hello. It does not move: it
  stands on the panel's bottom edge on desktop and fades out above the heading
  on phones. It loads only when the visitor scrolls near it.
- Scroll motion is CSS only (scroll-driven animations): a 2 px trace under
  the header grows as the visitor reads down the page, and section headers and
  cards rise into place as they enter. Browsers without scroll timelines get
  the finished page.
- Accessibility checks (axe) run on the settled page with reduced motion: a
  card half way through its reveal is see-through and would fail contrast.
- `prefers-reduced-motion`: the terminal shows the whole session, career spans
  are drawn full length, the reading trace is shown finished, no packets travel.

## Rules

Do:

- Keep amber for what is live right now: the request in flight, the terminal
  cursor, a career span still running. If anything else glows, none of it means
  anything.
- Pair every action button with an icon, and give every button a hover state
  (solid fill turns into its own outline).
- Write real content. No placeholder text, no invented numbers.
- Check every new colour pair for contrast before using it.

Don't:

- Purple gradients, glassmorphism, glowing blobs, generic card grids.
- Animate layout properties when a transform will do.
- Load the scroll library before the page has painted.

## Icon and link preview

- Favicon (`public/favicon.svg`): two service nodes on one link with the amber request
  between them, the whole site in 16 px.
- Link preview (`public/og-image.png`, 1200 × 630): the hero line and the request path, with
  the packet on the Kafka → Worker hop. It is drawn from `build/social/` with the real fonts
  and tokens; after changing it, run `npm run social:images` and commit the new images.
