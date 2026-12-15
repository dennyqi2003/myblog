// Parsing + rendering for the notes/ corpus.
//
// Every note opens with the same five metadata lines, then a blank line, then
// the body — see splitNote() below. File names and folders carry no metadata;
// only the header does.
//
// The markdown body is rendered through the same remark/rehype stack as
// markdown-rendering/, with one deliberate difference: raw HTML is preserved
// (rehype-raw) instead of being dropped, because the corpus embeds <img>, <u>
// and <div align="center">.

import { createHash } from 'node:crypto'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkBreaks from 'remark-breaks'
import remarkRehype from 'remark-rehype'
import rehypeRaw from 'rehype-raw'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import rehypeStringify from 'rehype-stringify'
import { visit } from 'unist-util-visit'
import katex from 'katex'

/** Tags used as workflow markers rather than topics — hidden from the tag tree. */
export const HIDDEN_TAGS = new Set(['tmp', 'old', 'old1', 'old2', 'Category', 'other'])

// ---------------------------------------------------------------------------
// Note metadata
// ---------------------------------------------------------------------------

/**
 * Every note opens with a header of `[^Key]: value` lines, then a blank line,
 * then the body. Three keys are required:
 *
 *   [^Date]: 2025.12.16
 *   [^Title]: 01 Representing and Manipulating Information
 *   [^Tag]: Informatics, Computer Systems, Computer Architecture
 *
 * and the rest are optional, usually placed after them:
 *
 *   [^Modified]: 2026.10.04  (last modified; shown next to the date)
 *   [^Summary]: One line of markdown, $\LaTeX$ allowed — the list excerpt.
 *   [^Visible]: 0        (0 hides the note everywhere; default 1)
 *   [^Order]: 3          (sort key among notes of the same category)
 *
 * Older notes may still carry [^Author] and [^ERT ]; they are accepted and
 * ignored, so those notes keep parsing.
 *
 * The file name and the folders above it carry no meaning.
 *
 * These are read as raw lines rather than from the parse tree on purpose. GFM
 * reads `[^X]: …` as a footnote definition — which is why they never appear on
 * the page — but `[^ERT ]` has a space inside its label, so remark does not
 * recognise that one as a definition and folds the line into the content of
 * the *Date* definition above it. Nothing downstream can then tell the two
 * apart, so the tree is the wrong place to read from.
 */
export const META_KEYS = ['Date', 'Title', 'Tag']
export const OPTIONAL_KEYS = ['Modified', 'Summary', 'Visible', 'Order', 'Author', 'ERT']

// `[^ERT ]` and `[^ERT]` both name the key ERT; keys are case-insensitive.
const KNOWN_KEYS = new Map([...META_KEYS, ...OPTIONAL_KEYS].map((k) => [k.toLowerCase(), k]))

/**
 * Splits a note into `{ meta, body }`, or returns null when a required key is
 * missing. The header is the run of known `[^Key]: value` lines at the top, in
 * any order; the first line that is not one ends it (so a body footnote such
 * as `[^1]: …` is never mistaken for metadata). `body` is normalised to \n and
 * has the header and the blank lines after it removed, so callers never have
 * to think about the metadata again.
 *
 * @param {string} source
 */
export function splitNote(source) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const meta = {}

  let i = 0
  for (; i < lines.length; i++) {
    const m = lines[i].match(/^\[\^([^\]]*)\]\s*:\s*(.*)$/)
    const key = m && KNOWN_KEYS.get(m[1].trim().toLowerCase())
    if (!key) break
    meta[key] = m[2].trim()
  }
  if (!META_KEYS.every((key) => key in meta)) return null

  const rest = lines.slice(i)
  while (rest.length && rest[0].trim() === '') rest.shift()

  return { meta, body: rest.join('\n') }
}

/** `2025.12.16`, `2025-12-16` or `2025/12/16` -> `2025-12-16`; null if none. */
function isoDate(text) {
  const m = text.match(/(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})/)
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : null
}

/**
 * @param {string} source
 * @returns {{tags: string[], date: string, modified: string, modifiedInvalid: boolean, title: string,
 *            summary: string, visible: boolean, order: number|null, orderInvalid: boolean,
 *            body: string}|null}
 */
export function parseNote(source) {
  const split = splitNote(source)
  if (!split) return null
  const { meta, body } = split

  const date = isoDate(meta.Date)
  if (!date) return null
  if (!meta.Title) return null

  // [^Modified]: same formats as [^Date]; unparseable values are reported.
  const modifiedText = meta.Modified ?? ''
  const modified = modifiedText ? isoDate(modifiedText) : ''

  // Visible: only an explicit 0 (or false / no) hides a note.
  const visible = !/^(0|false|no)$/i.test(meta.Visible ?? '')

  // Order: an integer; anything else is ignored (and reported by the build).
  const orderText = meta.Order ?? ''
  const order = /^[+-]?\d+$/.test(orderText) ? Number(orderText) : null

  return {
    date,
    modified: modified ?? '',
    modifiedInvalid: modifiedText !== '' && !modified,
    title: meta.Title,
    // Order is the author's and is what the tag tree is built from.
    tags: meta.Tag.split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    summary: meta.Summary ?? '',
    visible,
    order,
    orderInvalid: orderText !== '' && order === null,
    body,
  }
}

/**
 * Stable 6-character lowercase-alphanumeric id derived from the note's path
 * relative to notes/, so a post keeps its URL as long as the note stays put.
 * A note that is renamed or moved lands on a new id; that is the trade for not
 * reading the id out of anything the author edits.
 */
export function resolveHash(relPath, taken) {
  const digest = createHash('sha1').update(relPath, 'utf8').digest()
  const full = BigInt('0x' + digest.subarray(0, 12).toString('hex')).toString(36)
  for (let len = 6; len <= full.length; len++) {
    const candidate = full.slice(0, len)
    if (!taken.has(candidate)) {
      taken.add(candidate)
      return candidate
    }
  }
  throw new Error(`Could not derive a unique id for ${relPath}`)
}

// ---------------------------------------------------------------------------
// Source pre-processing
// ---------------------------------------------------------------------------

/**
 * Ported verbatim from markdown-rendering/source/markdown.tsx (escapeBrackets):
 * turns LaTeX's \[..\] / \(..\) delimiters into the $$..$$ / $..$ that
 * remark-math understands, without touching fenced or inline code.
 */
export function escapeBrackets(text) {
  const pattern = /(```[\s\S]*?```|`.*?`)|\\\[([\s\S]*?[^\\])\\\]|\\\((.*?)\\\)/g
  return text.replace(pattern, (match, codeBlock, squareBracket, roundBracket) => {
    if (codeBlock) return codeBlock
    if (squareBracket) return `$$${squareBracket}$$`
    if (roundBracket) return `$${roundBracket}$`
    return match
  })
}

/**
 * Points every local image at /image/<basename>; remote URLs are left alone.
 * Some references arrive percent-encoded (Typora encodes the Windows path into
 * the href), so they are decoded before the basename is taken.
 */
function rewriteImageSrc(src, dir = 'image') {
  if (!src) return src
  if (/^(https?:)?\/\//i.test(src) || src.startsWith('data:')) return src

  let decoded = src
  if (/%[0-9a-fA-F]{2}/.test(decoded)) {
    try {
      decoded = decodeURIComponent(decoded)
    } catch {
      /* leave it encoded and take the basename as-is */
    }
  }
  const base = decoded.replace(/\\/g, '/').split('/').pop()
  return base ? `/${dir}/${base}` : src
}

/** Points local <audio>/<source> files at /audio/<basename> (kept in notes/audio/). */
function rehypeAudio() {
  return (tree) => {
    visit(tree, 'element', (node, _i, parent) => {
      const isAudio = node.tagName === 'audio'
      const isSource = node.tagName === 'source' && parent?.tagName === 'audio'
      if (!isAudio && !isSource) return
      const props = node.properties ?? (node.properties = {})
      if (props.src) props.src = rewriteImageSrc(props.src, 'audio')
      if (isAudio) props.preload = props.preload ?? 'metadata'
    })
  }
}

// ---------------------------------------------------------------------------
// rehype plugins
// ---------------------------------------------------------------------------

/** Rewrites <img> sources and turns Typora's ignored `zoom:N%` into a real width. */
function rehypeImages() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'img') return
      const props = node.properties ?? (node.properties = {})

      props.src = rewriteImageSrc(props.src)
      props.loading = props.loading ?? 'lazy'
      props.decoding = props.decoding ?? 'async'

      const style = typeof props.style === 'string' ? props.style : ''
      // A hand-typed `zoom:80` (no %) is CSS for 80× and would blow the image
      // up into a page of blank space, so a bare number is read as a percent
      // too (`zoom:0.8` as 80%). The zoom itself is always dropped.
      const zoom = style.match(/zoom\s*:\s*([\d.]+)\s*(%?)/i)
      if (zoom) {
        const value = Number(zoom[1])
        const pct = zoom[2] || value > 1 ? value : value * 100
        const rest = style
          .split(';')
          .map((d) => d.trim())
          .filter((d) => d && !/^zoom\s*:/i.test(d))
        rest.push(`max-width:${pct}%`)
        props.style = rest.join(';')
      }
    })
  }
}

/** The page supplies the <h1>; demote any in-body H1 so there is only one.
 *  The `md-h1` class keeps its markdown level visible to the frontend, which
 *  styles it apart from a `##` and numbers the outline from it. */
function rehypeDemoteHeadings() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'h1') return
      node.tagName = 'h2'
      const cls = node.properties.className
      node.properties.className = [...(Array.isArray(cls) ? cls : cls ? [cls] : []), 'md-h1']
    })
  }
}

/** Fenced blocks are wrapped so the client can attach copy + fold controls. */
function rehypeCodeBlocks() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'pre') return
      const code = node.children?.find((c) => c.type === 'element' && c.tagName === 'code')
      if (!code) return
      const lang = (code.properties?.className ?? [])
        .map(String)
        .find((c) => c.startsWith('language-'))
        ?.slice('language-'.length)

      if (lang === 'mermaid') {
        node.tagName = 'div'
        node.properties = { className: ['mermaid-block'] }
        node.children = [
          {
            type: 'element',
            tagName: 'div',
            properties: { className: ['mermaid-source'], hidden: true },
            children: [{ type: 'text', value: rawText(code) }],
          },
        ]
        return
      }

      code.properties.className = [...(code.properties.className ?? []), 'code-body']
      node.properties = { ...(node.properties ?? {}), className: ['code-block'] }
    })
  }
}

function rawText(node) {
  if (node.type === 'text') return node.value
  if (node.children) return node.children.map(rawText).join('')
  return ''
}

// ---------------------------------------------------------------------------
// Blackboard-bold 1 (\mathbb{1})
// ---------------------------------------------------------------------------

/**
 * KaTeX's blackboard font has capitals only, so \mathbb{1} falls back to a
 * plain 1. Each \mathbb{1} is rewritten to U+1D7D9 (𝟙) inside a `bb-one`
 * class; markdown.css draws that one code point from a 1 KB one-glyph font
 * (public/fonts/blackboard-one-cm.woff, the New Computer Modern 𝟙 that
 * Typora's MathJax uses). No other formula changes.
 */
const BB_ONE = /\\mathbb\s*(?:\{\s*1\s*\}|1(?![0-9]))/g
const bbOne = (tex) => tex.replace(BB_ONE, '\\htmlClass{bb-one}{\\text{\u{1D7D9}}}')
const trustBbOne = (ctx) => ctx.command === '\\htmlClass' && ctx.class === 'bb-one'

function remarkBbOne() {
  return (tree) => {
    visit(tree, ['math', 'inlineMath'], (node) => {
      node.value = bbOne(node.value)
      // remark-math also copies the TeX into data.hChildren, which is what
      // rehype-katex actually reads.
      visit({ type: 'root', children: node.data?.hChildren ?? [] }, 'text', (t) => {
        t.value = bbOne(t.value)
      })
    })
  }
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm, { singleTilde: false })  // "2~7cm" is a range, not strikethrough (Typora only strikes ~~x~~)
  .use(remarkMath)
  .use(remarkBreaks)
  .use(remarkBbOne)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  // A handful of notes wrap Chinese prose in $..$, which KaTeX reports as
  // "unicode text in math mode". Rendering it as text is the least surprising
  // outcome, so strict mode is off rather than the note being dropped.
  .use(rehypeKatex, { strict: 'ignore', throwOnError: false, trust: trustBbOne })
  .use(rehypeHighlight, { detect: false, ignoreMissing: true })
  .use(rehypeDemoteHeadings)
  .use(rehypeImages)
  .use(rehypeAudio)
  .use(rehypeCodeBlocks)
  .use(rehypeStringify, { allowDangerousHtml: true })

const parser = unified()
  .use(remarkParse)
  .use(remarkGfm, { singleTilde: false })  // "2~7cm" is a range, not strikethrough (Typora only strikes ~~x~~)
  .use(remarkMath)
  .use(remarkBreaks)

export function renderMarkdown(source) {
  const normalised = source.replace(/\r\n?/g, '\n')
  return String(processor.processSync(escapeBrackets(normalised)))
}

const HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  nbsp: ' ',
  '#x27': "'",
  '#x2F': '/',
  '#x3C': '<',
  '#x3E': '>',
  '#x26': '&',
}

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, name) => {
    if (HTML_ENTITIES[name] != null) return HTML_ENTITIES[name]
    if (name[0] === '#') {
      const code = name[1] === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10)
      if (Number.isFinite(code)) return String.fromCodePoint(code)
    }
    return m
  })
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
}

/** An alert quote's marker line (`> [!NOTE]` …) is markup, not text: the
 *  page turns it into a styled block (src/callouts.js), so the excerpt and the
 *  search index leave it out. */
const ALERT_MARKER = /\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gi
const dropAlertMarkers = (text) => text.replace(ALERT_MARKER, '')

/**
 * Plain text used for the list excerpt and the search index. Maths is dropped
 * entirely (the KaTeX markup would otherwise index as a soup of symbols) and
 * raw HTML is reduced to its text.
 */
export function toPlainText(source, { limit = Infinity } = {}) {
  const tree = parser.parse(source.replace(/\r\n?/g, '\n'))
  const chunks = []

  const walk = (node, inMath) => {
    if (chunks.join(' ').length > limit) return
    switch (node.type) {
      case 'text':
        if (!inMath) chunks.push(dropAlertMarkers(node.value))
        break
      case 'inlineCode':
      case 'code':
        if (!inMath) chunks.push(node.value)
        break
      case 'html':
        if (!inMath) chunks.push(stripTags(node.value))
        break
      case 'inlineMath':
      case 'math':
        return // dropped on purpose
      case 'image':
        return
      case 'break':
        chunks.push(' ')
        break
      case 'tableCell':
      case 'paragraph':
      case 'heading':
      case 'listItem': {
        for (const child of node.children ?? []) walk(child, inMath)
        chunks.push(' ')
        break
      }
      default:
        for (const child of node.children ?? []) walk(child, inMath)
    }
  }

  walk(tree, false)

  return chunks
    .join(' ')
    .replace(/\s+/g, ' ')
    .replace(/\s([,.!?;:，。！？；：])/g, '$1')
    .trim()
}

/**
 * The opening of the note as plain text — what the list shows when a note has
 * no [^Summary]. It runs across paragraphs and headings, and is long enough
 * to fill the two-line excerpt at any column width; the page clamps it and
 * adds the ellipsis.
 */
export function openingText(source, limit = 300) {
  const text = toPlainText(source, { limit })
  return text.length > limit ? text.slice(0, limit) : text
}

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * The same opening as openingText, but as HTML with the maths kept: each
 * formula is typeset with KaTeX — the engine and options the body uses — in
 * inline style, so display maths does not break the two-line excerpt. Text
 * and code come through escaped; images are dropped. `limit` counts visible
 * characters, a formula by the length of its source.
 */
export function openingHtml(source, limit = 300) {
  const tree = parser.parse(escapeBrackets(source.replace(/\r\n?/g, '\n')))
  const parts = []
  let length = 0

  const push = (html, size) => {
    parts.push(html)
    length += size
  }
  const walk = (node) => {
    if (length > limit) return
    switch (node.type) {
      case 'text': {
        const text = dropAlertMarkers(node.value)
        return push(escapeHtml(text), text.length)
      }
      case 'inlineCode':
      case 'code':
        return push(escapeHtml(node.value), node.value.length)
      case 'html': {
        const text = stripTags(node.value)
        return push(escapeHtml(text), text.length)
      }
      case 'inlineMath':
      case 'math':
        return push(
          katex.renderToString(bbOne(node.value), {
            displayMode: false,
            strict: 'ignore',
            throwOnError: false,
            trust: trustBbOne,
          }),
          node.value.length,
        )
      case 'image':
        return
      case 'break':
        return push(' ', 1)
      case 'tableCell':
      case 'paragraph':
      case 'heading':
      case 'listItem':
        for (const child of node.children ?? []) walk(child)
        return push(' ', 1)
      default:
        for (const child of node.children ?? []) walk(child)
    }
  }
  walk(tree)

  return parts.join('').replace(/\s+/g, ' ').trim()
}
