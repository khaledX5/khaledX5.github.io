import { describe, expect, it } from 'vitest'
import { injectApp } from './injectApp.ts'

const PAGE = '<body><div id="root"></div><script type="module" src="/x.js"></script></body>'

describe('injectApp', () => {
  it('puts the rendered app inside the empty root element', () => {
    expect(injectApp(PAGE, '<main>hi</main>')).toBe(
      '<body><div id="root"><main>hi</main></div><script type="module" src="/x.js"></script></body>',
    )
  })

  it('copies the markup as it is, even when it holds replacement patterns', () => {
    expect(injectApp(PAGE, '<p>$& and $1</p>')).toContain('<div id="root"><p>$& and $1</p></div>')
  })

  it('fails loudly when the page has no empty root to fill', () => {
    expect(() => injectApp('<body></body>', '<main></main>')).toThrow(/#root/)
  })
})
