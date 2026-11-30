// GitHub / Typora alert blocks: a quote whose first line is `[!NOTE]`, `[!TIP]`,
// `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`. The build renders them as plain
// quotes with the marker as text; this turns each into
// <blockquote class="callout callout-note"> (etc.) and drops the marker, so the
// styles in markdown.css take over. Runs on the HTML string, so the
// prerenderer and the browser produce the same markup.
//
// [!NOTE] is a proof block ("Proof." above, "Qed." below) and [!TIP] a proof
// sketch ("Proof Sketch." above); see markdown.css.

const MARKER = /<blockquote>(\s*)<p>\[!(note|tip|important|warning|caution)\][ \t]*(<br\s*\/?>\s*|<\/p>\s*)?/gi

export function renderCallouts(html) {
  return html.replace(MARKER, (whole, space, kind, after = '') => {
    const open = `<blockquote class="callout callout-${kind.toLowerCase()}">${space}`
    // `[!NOTE]</p>` — the marker had a paragraph to itself.
    if (after.startsWith('</')) return open
    // `[!NOTE]<br>` (or text on the same line) — the paragraph goes on.
    return `${open}<p>`
  })
}
