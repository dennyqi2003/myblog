<script setup>
// The post outline, in its own card in the right-hand column (in the drawer on
// a phone). The behaviour is NexT's: the heading above the top of the window
// is the current one, its branch of the outline is unfolded, and the outline
// scrolls itself to keep that entry in the middle.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { byHash } from '../data.js'
import { outlineOf } from '../toc.js'
import FaIcon from './FaIcon.vue'
import TocList from './TocList.vue'

const emit = defineEmits(['navigate'])

const route = useRoute()

const outline = computed(() =>
  route.name === 'post' ? outlineOf(route.params.hash) : { items: [], flat: [] },
)
const hasToc = computed(() => outline.value.flat.length > 0)
const postTitle = computed(() =>
  route.name === 'post' ? (byHash.get(route.params.hash)?.title ?? '') : '',
)

/** The card's own scroll box, used when the outline is taller than the card. */
const container = ref(null)

// --- outline state --------------------------------------------------------------

const currentIndex = ref(-1)
const rowHeight = ref(0)

const current = computed(() => outline.value.flat[currentIndex.value] ?? null)

const active = computed(() => {
  const ids = new Set()
  for (let node = current.value; node; node = node.parent) ids.add(node.id)
  return ids
})

/** NexT's activateNavByIndex height pass: every list on the current branch is
 *  opened to the height of its own rows plus the open list nested inside it,
 *  so the unfold can be a height transition rather than a jump. Rows never
 *  wrap (white-space: nowrap), so a row is one line-height tall. */
const expanded = computed(() => {
  const heights = new Map()
  let top = 0
  const node = current.value
  if (node && rowHeight.value) {
    let h = 0
    if (node.children.length) {
      h = node.children.length * rowHeight.value + 5
      heights.set(node.id, h)
    }
    for (let child = node; child; child = child.parent) {
      const siblings = child.parent ? child.parent.children : outline.value.items
      h += siblings.length * rowHeight.value + 5
      if (child.parent) heights.set(child.parent.id, h)
      else top = h
    }
  }
  return { heights, top }
})
const heights = computed(() => expanded.value.heights)
const topHeight = computed(() => expanded.value.top)

let sections = []

/** Room a heading keeps above it when scrolled to: its CSS scroll-margin-top,
 *  which the minimal skin sets to clear its sticky top bar (0 otherwise). */
function marginOf(el) {
  return el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0
}

/** Window scroll position that puts a heading at the top of the view. */
function scrollTopOf(el) {
  return el.getBoundingClientRect().top + window.scrollY - marginOf(el)
}

function collectSections() {
  sections = outline.value.flat.map((node) => document.getElementById(node.id))
  const row = container.value?.querySelector('.post-toc .nav-item')
  if (row) rowHeight.value = parseFloat(getComputedStyle(row).lineHeight) || 0
}

/** NexT's updateActiveNav: the last heading whose top has passed 10px from
 *  the top of the window; before the first one, the first one. */
function updateActiveNav() {
  if (!sections.length) return
  let index = sections.findIndex((el) => el && el.getBoundingClientRect().top - marginOf(el) > 10)
  if (index === -1) index = sections.length - 1
  else if (index > 0) index--
  if (index !== currentIndex.value) currentIndex.value = index
}

// Keep the current entry in the middle of the outline when it is taller than
// the card, as NexT does.
watch(currentIndex, async () => {
  await nextTick()
  const box = container.value
  const target = box?.querySelector('.post-toc .active-current')
  if (!box || !target) return
  const top =
    box.scrollTop -
    box.offsetHeight / 2 +
    target.getBoundingClientRect().top -
    box.getBoundingClientRect().top
  box.scrollTo({ top, behavior: 'smooth' })
})

// --- jumping ------------------------------------------------------------------

// Images in a post load lazily and carry no size, so right after a jump the
// ones just above the heading load, grow, and push it down the page. For a few
// seconds after a jump, every time the article changes height it is put back
// at the top, until the reader scrolls or clicks for themselves.
const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'mousedown']
let stopFollowing = null

function followHeading(target) {
  stopFollowing?.()
  const align = () => window.scrollTo({ top: scrollTopOf(target), behavior: 'instant' })
  const observer = new ResizeObserver(align)
  observer.observe(target.closest('.markdown-body') ?? document.body)
  const stop = () => {
    observer.disconnect()
    clearTimeout(timer)
    for (const type of USER_INPUT) window.removeEventListener(type, stop)
    stopFollowing = null
  }
  const timer = setTimeout(stop, 5000)
  for (const type of USER_INPUT) window.addEventListener(type, stop, { passive: true })
  stopFollowing = stop
}

function jump(id) {
  const target = document.getElementById(id)
  if (!target) return
  // Straight to the heading, no scroll animation.
  window.scrollTo({ top: scrollTopOf(target), behavior: 'instant' })
  followHeading(target)
  // replaceState rather than pushState: the router owns history entries.
  history.replaceState(history.state, '', `#${encodeURIComponent(id)}`)
  emit('navigate')
}

/** The post title heading the outline: back to the top of the article. */
function toTitle() {
  window.scrollTo({ top: 0, behavior: 'instant' })
  history.replaceState(history.state, '', route.path)
  emit('navigate')
}

// --- lifecycle ----------------------------------------------------------------

watch(
  () => route.path,
  () => {
    currentIndex.value = -1
    collectSections()
    updateActiveNav()
  },
  { flush: 'post' },
)

onMounted(() => {
  collectSections()
  updateActiveNav()
  window.addEventListener('scroll', updateActiveNav, { passive: true })
  window.addEventListener('resize', updateActiveNav, { passive: true })
})

onBeforeUnmount(() => {
  stopFollowing?.()
  window.removeEventListener('scroll', updateActiveNav)
  window.removeEventListener('resize', updateActiveNav)
})
</script>

<template>
  <aside class="toc-column" :class="{ empty: !hasToc }">
    <div v-if="hasToc" class="sidebar-inner toc-card">
      <div ref="container" class="toc-scroll">
        <div class="post-toc">
          <!-- Shown only in the minimal skin, in place of the post title. -->
          <p class="toc-label"><FaIcon name="outline" />On this page</p>
          <a class="post-toc-title" :href="route.path" @click.prevent="toTitle">
            {{ postTitle }}
          </a>
          <TocList
            :items="outline.items"
            :active="active"
            :current="current?.id ?? ''"
            :heights="heights"
            :style="{ '--height': `${topHeight}px` }"
            @jump="jump"
          />
        </div>
      </div>
    </div>
  </aside>
</template>
