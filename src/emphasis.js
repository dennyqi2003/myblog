// Underlined text (<u>) is shown as Chinese emphasis dots (着重号). CSS's own
// text-emphasis reserves room for the marks and makes the line taller, so the
// dots are drawn as a background under each character instead, which takes no
// room. For the dots to sit under each character, every run of text inside a
// <u> gets its own <span class="em-dots"> (the dot pattern restarts at each
// run); formulas (KaTeX) are left out of these runs, so they get no dots.
// Runs on the HTML string, like src/callouts.js.

const KATEX_OPEN = /^<span class="katex(?:-display)?"/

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
    } else if (mathDepth === 0 && token.trim()) {
      out += `<span class="em-dots">${token}</span>`
    } else {
      out += token
    }
  }
  return out
}

export function renderEmphasis(html) {
  return html.replace(/<u>([\s\S]*?)<\/u>/g, (whole, inner) => `<u>${wrapRuns(inner)}</u>`)
}
