// Post outline, derived from the already-rendered body HTML. This lives on the
// display side on purpose: the build hands over plain HTML, and the frontend
// gives the headings anchors and reads the outline back out of them. It runs on
// strings rather than the DOM, so the prerenderer and the browser produce the
// same ids and the same sidebar markup.

import { bodyOf } from './content.js'
import { renderCallouts } from './callouts.js'
import { renderEmphasis } from './emphasis.js'

const HEADING = /<h([2-6])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi
const ID_ATTR = /\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/i

const cache = new Map()

/** Headings that close a note with its sources get no section number. */
const UNNUMBERED = /^(参考资料|参考文献|references?|bibliography)$/i

/** A note that contains `<div title="no-number"></div>` (anywhere, usually at
 *  the top) gets no section numbers at all. The Typora theme (qxz-idx.css)
 *  reads the same marker; it is a title rather than a class because Typora's
 *  editor strips class, id and data-* from HTML blocks. */
const NO_NUMBER = /<div\b[^>]*\btitle\s*=\s*["']no-number["']/i

function decodeEntities(text) {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, '&')
}

/** Visible text of a heading. KaTeX renders every formula twice (MathML for
 *  screen readers, HTML for the eye); only the MathML annotation is dropped so
 *  the text is not doubled. */
function headingText(inner) {
  const withoutMathml = inner.replace(/<span class="katex-mathml">[\s\S]*?<\/math><\/span>/g, '')
  return decodeEntities(withoutMathml.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim()
}

/** GitHub-style slug: lowercased, punctuation dropped, spaces to hyphens.
 *  CJK characters are letters and survive as-is. */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\s-]/gu, '')
    .trim()
    .replace(/\s/g, '-')
}

/** Heading markup for the outline: links flattened to text (an <a> cannot
 *  sit inside the outline's own <a>), ids removed so nothing is duplicated. */
function outlineHtml(inner) {
  return inner
    .replace(/<a\b[^>]*>/gi, '')
    .replace(/<\/a>/gi, '')
    .replace(/\sid\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
}

/**
 * @param {string} html rendered post body
 * @returns {{ html: string, items: Array, flat: Array }}
 *   `html` — the body with an id on every h2–h6;
 *   `items` — nested outline, each node `{ id, level, number, text, html, children }`;
 *   `flat` — the same nodes in document order (what the scroll spy indexes).
 */
export function buildOutline(html) {
  const taken = new Set()
  for (const m of html.matchAll(/\sid\s*=\s*"([^"]*)"/g)) taken.add(m[1])

  // Markdown level of every heading: a `#` arrives as h2.md-h1 (the page owns
  // the real <h1>). Numbering starts from the note's highest level, so a note
  // whose top headings are `##` is numbered 1, 1.1, … just like one using `#`.
  const levelOf = (tag, attrs) => (/\bclass\s*=\s*"[^"]*\bmd-h1\b/.test(attrs) ? 1 : Number(tag))
  let top = 7
  for (const [, tag, attrs = '', inner] of html.matchAll(HEADING)) {
    const text = headingText(inner)
    if (text && !UNNUMBERED.test(text)) top = Math.min(top, levelOf(tag, attrs))
  }
  const counts = [0, 0, 0, 0, 0, 0, 0]
  const numbering = !NO_NUMBER.test(html)

  const flat = []
  const out = html.replace(HEADING, (whole, tag, attrs = '', inner) => {
    const text = headingText(inner)
    if (!text) return whole

    // A references heading is left unnumbered, does not advance the count,
    // and sits at the top of the outline whatever its markdown level.
    const unnumbered = UNNUMBERED.test(text)
    const level = unnumbered ? Math.min(top, levelOf(tag, attrs)) : levelOf(tag, attrs)
    let number = ''
    if (numbering && !unnumbered) {
      // Same rule as the CSS counters in the Typora theme: a skipped level
      // shows as 0 (h2 followed straight by h4 gives 1.0.1).
      counts[level]++
      for (let l = level + 1; l < counts.length; l++) counts[l] = 0
      // Headings before the first top-level one (a `##` ahead of the first
      // `#`) would start with 0; leading zeros are dropped, so they read 1, 2.
      const parts = counts.slice(top, level + 1)
      while (parts.length > 1 && parts[0] === 0) parts.shift()
      number = parts.join('.')
    }

    const existing = attrs.match(ID_ATTR)
    let id = existing ? existing[1] ?? existing[2] : ''
    if (!id) {
      const base = slugify(text) || 'section'
      id = base
      for (let n = 1; taken.has(id); n++) id = `${base}-${n}`
      taken.add(id)
    }

    flat.push({ id, level, number, text: text.replace(/[\u200b\u200c\u200d\ufeff]/g, ''), html: outlineHtml(inner), children: [] })
    const numbered = number ? `<span class="heading-number">${number}</span>${inner}` : inner
    const open = existing ? `<h${tag}${attrs}>` : `<h${tag} id="${id}"${attrs}>`
    return `${open}${numbered}</h${tag}>`
  })

  // Nest by relative level, so a note that skips from h2 to h4 still gets a
  // child rather than a hole.
  const items = []
  const stack = []
  for (const node of flat) {
    while (stack.length && stack[stack.length - 1].level >= node.level) stack.pop()
    const siblings = stack.length ? stack[stack.length - 1].children : items
    siblings.push(node)
    node.parent = stack[stack.length - 1] ?? null
    stack.push(node)
  }

  return { html: out, items, flat }
}

/** Outline for a post whose body `loadBody` has already fetched. */
export function outlineOf(hash) {
  if (cache.has(hash)) return cache.get(hash)
  const html = bodyOf(hash)
  // Alert quotes ([!NOTE] etc.) become styled callouts, and underlines get
  // their emphasis-dot runs, before anything else.
  const outline = buildOutline(renderEmphasis(renderCallouts(html)))
  if (html) cache.set(hash, outline)
  return outline
}
