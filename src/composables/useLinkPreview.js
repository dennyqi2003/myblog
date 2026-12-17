// Hovering a link to a post shows where it leads: the target's category path,
// its title and, for a link to a section, the headings down to that section,
// joined by " › " (信息 › 机器学习 › 大语言模型 › Transformer › Attention › KV-Cache).
// Every step is itself a link — a category opens the Categories page filtered
// to it, the title opens the post, a heading opens the post at that heading —
// and the box stays open while the pointer moves from the link onto it.
// Client-only; the target body is fetched on first hover like a navigation
// would, and its outline is read with the same code that builds the sidebar.

import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { byHash } from '../data.js'
import { loadBody } from '../content.js'
import { outlineOf } from '../toc.js'
import { categoryName } from '../categoryNames.js'

const POST_PATH = /^\/post\/([^/]+)\/?$/
const SHOW_DELAY = 150
/** Time to cross the gap between the link and the box before it closes. */
const HIDE_DELAY = 300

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

/** The steps of the path, each `{ text, href }`. */
async function describe({ hash, id }) {
  const post = byHash.get(hash)
  const steps = post.tags.map((tag, i) => ({
    text: categoryName(tag),
    href: `/categories/?t=${encodeURIComponent(post.tags.slice(0, i + 1).join('/'))}`,
  }))
  steps.push({ text: post.title, href: `/post/${hash}/` })
  if (id) {
    await loadBody(hash)
    const node = outlineOf(hash).flat.find((n) => n.id === id)
    const chain = []
    for (let n = node; n; n = n.parent) {
      chain.unshift({ text: n.text, href: `/post/${hash}/#${encodeURIComponent(n.id)}` })
    }
    steps.push(...chain)
  }
  return steps.filter((s) => s.text)
}

function render(el, steps) {
  el.textContent = ''
  steps.forEach((step, i) => {
    if (i) {
      const sep = document.createElement('span')
      sep.className = 'link-preview-sep'
      sep.textContent = ' › '
      el.appendChild(sep)
    }
    const a = document.createElement('a')
    a.href = step.href
    a.textContent = step.text
    el.appendChild(a)
  })
}

function place(el, anchor) {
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
  const below = top < margin
  if (below) top = box.bottom + 6
  el.classList.toggle('below', below)
  el.style.left = `${left}px`
  el.style.top = `${top}px`
}

export function useLinkPreview(rootRef) {
  const router = useRouter()
  let tip = null
  let current = null
  let showTimer = null
  let hideTimer = null
  let token = 0

  function hideNow() {
    clearTimeout(showTimer)
    clearTimeout(hideTimer)
    token++
    current = null
    tip?.classList.remove('visible')
  }

  function hideSoon() {
    clearTimeout(showTimer)
    clearTimeout(hideTimer)
    hideTimer = setTimeout(hideNow, HIDE_DELAY)
  }

  function show(anchor) {
    const target = targetOf(anchor)
    if (!target) return
    current = anchor
    const mine = ++token
    clearTimeout(showTimer)
    showTimer = setTimeout(async () => {
      let steps
      try {
        steps = await describe(target)
      } catch {
        return
      }
      if (mine !== token || current !== anchor || !anchor.isConnected) return
      render(tip, steps)
      tip.classList.add('visible')
      place(tip, anchor)
    }, SHOW_DELAY)
  }

  const onOver = (event) => {
    const anchor = event.target.closest?.('a[href]')
    if (anchor && anchor === current) {
      clearTimeout(hideTimer)
      return
    }
    if (!anchor) return
    hideNow()
    show(anchor)
  }
  const onOut = (event) => {
    if (!current) return
    const to = event.relatedTarget
    if (to && (current.contains(to) || tip.contains(to))) return
    hideSoon()
  }

  // The box itself: entering it keeps it open, leaving it closes it.
  const onTipEnter = () => clearTimeout(hideTimer)
  const onTipLeave = (event) => {
    const to = event.relatedTarget
    if (to && current && current.contains(to)) return
    hideSoon()
  }
  const onTipClick = (event) => {
    const a = event.target.closest?.('a[href]')
    if (!a) return
    // New tab, new window and the like stay with the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    hideNow()
    router.push(a.getAttribute('href'))
  }
  const onScroll = () => {
    // Scrolling while the pointer is over the box would move the link away
    // from under it; close it either way.
    if (current) hideNow()
  }

  onMounted(() => {
    const root = rootRef.value
    if (!root) return
    tip = document.createElement('div')
    tip.className = 'link-preview'
    tip.setAttribute('role', 'tooltip')
    document.body.appendChild(tip)
    tip.addEventListener('mouseenter', onTipEnter)
    tip.addEventListener('mouseleave', onTipLeave)
    tip.addEventListener('focusin', onTipEnter)
    tip.addEventListener('focusout', onTipLeave)
    tip.addEventListener('click', onTipClick)
    root.addEventListener('mouseover', onOver)
    root.addEventListener('mouseout', onOut)
    root.addEventListener('focusin', onOver)
    root.addEventListener('focusout', onOut)
    root.addEventListener('click', hideNow)
    window.addEventListener('scroll', onScroll, { passive: true })
  })

  onBeforeUnmount(() => {
    hideNow()
    tip?.remove()
    tip = null
    const root = rootRef.value
    if (root) {
      root.removeEventListener('mouseover', onOver)
      root.removeEventListener('mouseout', onOut)
      root.removeEventListener('focusin', onOver)
      root.removeEventListener('focusout', onOut)
      root.removeEventListener('click', hideNow)
    }
    window.removeEventListener('scroll', onScroll)
  })
}
