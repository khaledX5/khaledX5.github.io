# khaledX5.github.io

[![CI](https://github.com/khaledX5/khaledX5.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/khaledX5/khaledX5.github.io/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61dafb)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff)
![WCAG 2.2 AA](https://img.shields.io/badge/WCAG%202.2-AA-3dd68c)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

**My portfolio, drawn as a live system. One notification request travels a small architecture as you scroll, and my own career is drawn as a trace next to it.**

Backend work is invisible: a recruiter cannot click on an outbox or a retry topic. So the site shows it. You follow one request from the client, through the API, Kafka and a worker, to the provider that delivers it, then press a button and watch the same request fail, retry and land on the dead-letter topic.

**Live: [khaledx5.github.io](https://khaledx5.github.io)**

<p>
  <img src="docs/screenshots/home-desktop.png" width="620" alt="The first screen: the headline Every request, traced, an introduction, two buttons, and a 3D portrait of me standing out of a monitoring panel">
  <img src="docs/screenshots/home-mobile.png" width="186" alt="The first screen on a phone: the 3D portrait above the headline">
</p>

---

## Contents

- [What is on the page](#what-is-on-the-page)
- [Quick start](#quick-start)
- [Design](#design)
- [Architecture](#architecture)
- [Design decisions and trade-offs](#design-decisions-and-trade-offs)
- [Testing](#testing)
- [Performance and quality](#performance-and-quality)
- [Delivery](#delivery)
- [Project structure](#project-structure)
- [Limitations](#limitations)

---

## What is on the page

| Section      | What it does                                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Hero**     | The headline, who I am, a button into the request story and the CV as a PDF.                                                             |
| **About**    | A terminal that types `whoami` as you reach it, next to my career drawn as a trace: one span per job, open one to see what I did there.  |
| **Journey**  | A scroll story of one notification, step by step, with a trace panel and log lines. A button switches it to the failure path.            |
| **Projects** | The systems I have built. Each card opens a case study: the problem, what I built, the stack, and links to the code or the live product. |
| **Videos**   | Short videos from my YouTube channel, Codenta. Local posters; the player only loads when you press play.                                 |
| **Contact**  | Email and phone, each with a copy button, plus GitHub, LinkedIn and YouTube.                                                             |

<p>
  <img src="docs/screenshots/journey-failure.png" width="49%" alt="The journey on the failure path: the trace panel shows four failed attempts and the event landing on the dead-letter topic">
  <img src="docs/screenshots/case-study.png" width="49%" alt="The case study of the notification platform, open in a dialog">
</p>

## Quick start

Needs Node.js 22.12 or newer.

```bash
npm ci
npm run dev            # http://localhost:5173
```

| Command                            | What it runs                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `npm run verify`                   | Prettier check, ESLint, type check, unit tests with coverage (80% minimum) and the build.  |
| `npm run test:e2e`                 | Playwright end-to-end and accessibility tests against the production build.                |
| `npm run test:visual`              | Screenshot tests inside the Playwright Linux image (needs Docker), the same image CI uses. |
| `npm run build && npm run preview` | The site exactly as it ships: prerendered HTML, then hydration.                            |
| `npm run social:images`            | Redraws the link preview image and the home screen icon.                                   |
| `npm run docs:screenshots`         | Retakes the screenshots in this README from the production build.                          |

## Design

The direction is **Night Ops**: an observability screen at night. Deep navy, quiet lines, and one amber request that is always the brightest thing on screen. The navy and blue are the colours of my YouTube channel, so the videos and the site read as one brand. Type is Geist and Geist Mono, self-hosted.

Motion always explains something: a span grows from the month it started, the terminal types because a shell types. With `prefers-reduced-motion` everything is shown finished.

Tokens, contrast ratios, motion rules and the two directions I set aside are in **[DESIGN.md](DESIGN.md)**.

<img src="docs/screenshots/about.png" alt="The about section: a terminal showing whoami, what I work on now and my stack, next to my career drawn as a trace of spans from 2011 to now">

## Architecture

One page, no router, no backend. React renders it to HTML at build time; in the browser, React takes over the same markup.

```mermaid
flowchart TB
    data["src/data<br/>typed content"] --> sections["src/sections<br/>one folder per section"]
    motion["src/motion<br/>observers · view transitions"] --> sections
    sections --> app["App.tsx"]
    app -->|"build: renderToString"| html["dist/index.html<br/>full content in HTML"]
    html -->|"browser: hydrateRoot"| live["interactive page"]
```

| Module         | Responsibility                                                                              |
| -------------- | ------------------------------------------------------------------------------------------- |
| `src/data`     | Every word and link on the site, typed. Editing a project never touches a component.        |
| `src/sections` | One folder per section, each self-contained.                                                |
| `src/motion`   | The only place that knows about scroll position, view transitions and reduced motion.       |
| `build/`       | Build-time helpers: prerender, font preload, structured data, image and screenshot scripts. |

## Design decisions and trade-offs

### 1. Prerender at build time instead of a framework

The page is static, so it does not need a server or a router. A short script renders the app with `renderToString` after `vite build` and writes it into `index.html`; `main.tsx` hydrates it when the markup is there and renders from scratch on the dev server.

**Trade-off.** A small custom build step to own, instead of Next.js doing it. In exchange the content paints from HTML before any script runs, and on a throttled phone profile the first paint came in about 430 ms earlier (see [Performance](#performance-and-quality)).

### 2. No animation library

The plan said GSAP and ScrollTrigger. When I measured, nothing needed them: the journey and the about terminal use `IntersectionObserver`, section reveals, career spans and the reading trace are CSS scroll-driven animations, and case studies open with the View Transitions API. I dropped GSAP rather than ship a library for nothing.

**Trade-off.** Browsers without scroll-driven animations or view transitions get the finished page and an instant dialog. Nothing is missing, it just does not move.

### 3. The career trace is worked out, not drawn

Every span in `career.ts` carries the dates from my CV, and pure functions turn them into bar positions, periods and durations ("1y 2m"), with unit tests. Running spans end at a fixed month, `CAREER_AS_OF`, not at today's date: the HTML rendered at build time then matches what the browser hydrates, and the screenshot baselines do not change every month.

**Trade-off.** One date to move by hand when the CV changes. The terminal follows the same idea: the HTML holds the finished session, so it reads without script, and the typing is a list of frames computed from the text.

### 4. Content is data

Projects, videos, journey steps, my career and my profile live in `src/data` as typed constants. The structured data for search engines (`schema.org/Person`) is built from the same `PROFILE` the contact section shows, so the two cannot drift apart.

### 5. Reduced motion is a designed state

It is not "turn the animations off". The terminal shows the whole session, career spans are drawn full length, the reading trace is shown finished, sections appear without a reveal, and the case study dialog opens without a transition. Tests cover it at the unit level (stubbed `matchMedia`) and end to end.

### 6. No YouTube request until you press play

Each video shows a poster served from this site. Only a click mounts the `youtube-nocookie.com` player, and focus moves into it so keyboard users land where they expect. An end-to-end test fails if any request goes to YouTube before a click.

### 7. Screenshot baselines come from one Linux image

Font rendering differs between Windows, macOS and Linux, so baselines made on a laptop never match CI. The screenshot tests run in the official Playwright image both locally (through Docker) and in CI, and a unit test fails if the image tag and the installed Playwright version ever differ.

## Testing

| Layer         | Tool                    | What it covers                                                                                                                                                                                 |
| ------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit          | Vitest, Testing Library | Content rules, career positions and durations, typing frames, reduced motion, view transitions, every section, build helpers. Coverage must stay at 80% or more.                               |
| End to end    | Playwright              | Journey scroll and failure path, case study dialog (Escape returns focus), lazy videos, shared `/#section` links, hydration without mismatch, font preload, CV, link preview assets, 404 page. |
| Accessibility | `@axe-core/playwright`  | WCAG 2.2 AA at 375, 768, 1024, 1440 and 1920 px, plus the open dialog and the failure path.                                                                                                    |
| Visual        | Playwright screenshots  | The page at five widths and an open case study at two, compared pixel by pixel.                                                                                                                |

Two lessons are written into the tests. Axe runs on the settled page (reduced motion), because a section half way through its fade-in is see-through for a moment no one reads. And tests that are not about motion use reduced motion too, so a click never lands on a button that is still sliding into place.

## Performance and quality

Measured on the production build with Playwright and the Chrome DevTools Protocol, Slow 4G and 4x CPU slowdown, median of three runs:

| Change                             | Result                                             |
| ---------------------------------- | -------------------------------------------------- |
| Preload the two first-screen fonts | Layout shift 0.001 → 0                             |
| Prerender the page at build time   | First and largest contentful paint ~1340 → ~910 ms |

Lighthouse (mobile, local production build): **Best Practices 100**, **SEO 100**, **Accessibility 96**. The one flagged item is a section caught in the middle of its scroll reveal at the fold; the same check on the settled page passes, and that is what CI enforces.

## Delivery

Every push to `main` runs four jobs in GitHub Actions:

```mermaid
flowchart LR
    verify["verify<br/>format · lint · types · unit · build"] --> e2e["e2e + axe"]
    verify --> visual["screenshots<br/>Playwright image"]
    e2e --> deploy["deploy to<br/>GitHub Pages"]
    visual --> deploy
```

The site only deploys when everything before it passes, and a deployment is never cancelled half way. Dependabot opens grouped weekly updates and waits a week after each release before suggesting it.

## Project structure

```
src/
  data/          content: profile, career, journey, projects, videos (typed, tested)
  sections/      hero, about, journey, projects, videos, contact
  motion/        useInView, useActiveStep, useReducedMotion, viewTransition
  layout/        header, footer, hash links
  ui/            buttons, icons, container
  styles/        tokens.css (design tokens), global.css
build/           prerender, font preload, structured data, image and screenshot scripts
tests/e2e/       smoke, hero, sections, motion, performance, seo, a11y, visual
public/          CV, video posters, icons, link preview image
```

## Limitations

- English only. An Arabic version with a right-to-left layout is the next thing I would add.
- The site is one page; a blog or longer case studies would need routing, which is where a framework would start to earn its place.
- The numbers above are from local runs; GitHub Pages adds its own network and caching.

## License

Code under the [MIT License](LICENSE). Geist and Geist Mono are under the SIL Open Font License 1.1.
