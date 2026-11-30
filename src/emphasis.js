// Underlined text (<u>) is shown as Chinese emphasis dots (着重号). CSS's own
// text-emphasis reserves room for the marks and makes the line taller, so the
// dots are drawn as a background under each character instead, which takes no
// room. Only Chinese characters get a dot: each run of Han characters inside a
// <u> gets its own <span class="em-dots"> (the dot pattern, one per 1em,
// restarts at each run, so a dot sits under every character). Latin letters,
// digits, punctuation and formulas (KaTeX) are left out.
// Runs on the HTML string, like src/callouts.js.

const KATEX_OPEN = /^<span class="katex(?:-display)?"/
const HAN_RUN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/g

function wrapRuns(inner) {
  const tokens = inner.split(/(<[^>]+>)/)
  let out = ''
  let mathDepth = 0
  for (const token of tokens) {
    if (!token) continue
    if (token.startsWith('<')) {
      if (mathDepth > 0) {
        if (/^<span\b/.test(token)) mathDepth++
        else if (token === '</span>') mathDepth--
      } else if (KATEX_OPEN.test(token)) {
        mathDepth = 1
      }
      out += token
    } else if (mathDepth === 0) {
      out += token.replace(HAN_RUN, (run) => `<span class="em-dots">${run}</span>`)
    } else {
      out += token
    }
  }
  return out
}

export function renderEmphasis(html) {
  return html.replace(/<u>([\s\S]*?)<\/u>/g, (whole, inner) => `<u>${wrapRuns(inner)}</u>`)
}
