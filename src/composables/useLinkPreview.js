// Hovering a link to a post shows where it leads: the target's category path,
// its title and, for a link to a section, the headings down to that section,
// all joined by " › " (信息 › 机器学习 › 语言模型 › Transformer › Attention › KV-Cache).
// Client-only; the target body is fetched on first hover like a navigation
// would, and its outline is read with the same code that builds the sidebar.

import { onBeforeUnmount, onMounted } from 'vue'
import { byHash } from '../data.js'
import { loadBody } from '../content.js'
import { outlineOf } from '../toc.js'
import { categoryName } from '../categoryNames.js'

const POST_PATH = /^\/post\/([^/]+)\/?$/
const SHOW_DELAY = 150

let tip = null
function tipElement() {
  if (!tip) {
    tip = document.createElement('div')
    tip.className = 'link-preview'
    tip.setAttribute('role', 'tooltip')
    document.body.appendChild(tip)
  }
  return tip
}

/** The post hash and heading id a link points at, or null for any other link. */
function targetOf(anchor) {
  const raw = anchor.getAttribute('href')
  if (!raw) return null
  let url
  try {
    url = new URL(raw, window.location.href)
  } catch {
    return null
  }
  if (url.origin !== window.location.origin) return null
  const match = url.pathname.match(POST_PATH)
  if (!match || !byHash.has(match[1])) return null
  let id = ''
  try {
    id = decodeURIComponent(url.hash.slice(1))
  } catch {
    id = url.hash.slice(1)
  }
  return { hash: match[1], id }
}

async function describe({ hash, id }) {
  const post = byHash.get(hash)
  const parts = post.tags.map(categoryName)
  parts.push(post.title)
  if (id) {
    await loadBody(hash)
    const node = outlineOf(hash).flat.find((n) => n.id === id)
    const chain = []
    for (let n = node; n; n = n.parent) chain.unshift(n.text)
    parts.push(...chain)
  }
  return parts.filter(Boolean).join(' › ')
}

function place(anchor) {
  const el = tipElement()
  const rects = anchor.getClientRects()
  const box = rects.length ? rects[0] : anchor.getBoundingClientRect()
  const margin = 8
  el.style.left = '0px'
  el.style.top = '0px'
  const { width, height } = el.getBoundingClientRect()
  const maxLeft = document.documentElement.clientWidth - width - margin
  // Centred on the link, but kept inside the window.
  const centred = box.left + box.width / 2 - width / 2
  const left = Math.max(margin, Math.min(centred, maxLeft))
  let top = box.top - height - 6
  if (top < margin) top = box.bottom + 6
  el.style.left = `${left}px`
  el.style.top = `${top}px`
}

export function useLinkPreview(rootRef) {
  let current = null
  let timer = null
  let token = 0

  function hide() {
    clearTimeout(timer)
    token++
    current = null
    if (tip) tip.classList.remove('visible')
  }

  function show(anchor) {
    const target = targetOf(anchor)
    if (!target) return
    current = anchor
    const mine = ++token
    clearTimeout(timer)
    timer = setTimeout(async () => {
      let text
      try {
        text = await describe(target)
      } catch {
        return
      }
      if (mine !== token || current !== anchor || !anchor.isConnected) return
      const el = tipElement()
      el.textContent = text
      el.classList.add('visible')
      place(anchor)
    }, SHOW_DELAY)
  }

  const onOver = (event) => {
    const anchor = event.target.closest?.('a[href]')
    if (!anchor || anchor === current) return
    hide()
    show(anchor)
  }
  const onOut = (event) => {
    if (!current) return
    const to = event.relatedTarget
    if (to && current.contains(to)) return
    hide()
  }

  onMounted(() => {
    const root = rootRef.value
    if (!root) return
    root.addEventListener('mouseover', onOver)
    root.addEventListener('mouseout', onOut)
    root.addEventListener('focusin', onOver)
    root.addEventListener('focusout', onOut)
    root.addEventListener('click', hide)
    window.addEventListener('scroll', hide, { passive: true })
  })

  onBeforeUnmount(() => {
    hide()
    const root = rootRef.value
    if (root) {
      root.removeEventListener('mouseover', onOver)
      root.removeEventListener('mouseout', onOut)
      root.removeEventListener('focusin', onOver)
      root.removeEventListener('focusout', onOut)
      root.removeEventListener('click', hide)
    }
    window.removeEventListener('scroll', hide)
  })
}
