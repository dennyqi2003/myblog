<script setup>
// The second card of the left column, after NexT's Pisces scheme
// (layout/_macro/sidebar.njk and the back-to-top part of source/js/utils.js).
// It always shows the site overview; a post's outline has its own card in the
// right-hand column (PostToc.vue).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { posts } from '../data.js'
import { site } from '../site.js'
import FaIcon from './FaIcon.vue'

// --- back to top ----------------------------------------------------------------

const percent = ref(0)

function onScroll() {
  const height = document.body.scrollHeight - window.innerHeight
  percent.value = height > 0 ? Math.min((100 * window.scrollY) / height, 100) : 0
}

function backToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-inner">
      <div class="site-overview-wrap">
        <a class="site-author" :href="site.homepage" target="_blank" rel="noopener">
          <img
            class="site-author-image"
            :src="site.avatar"
            :alt="site.author"
            width="96"
            height="96"
          />
          <p class="site-author-name">{{ site.displayName }}</p>
        </a>

        <nav class="site-state">
          <div class="site-state-item site-state-posts">
            <router-link to="/archive/">
              <span class="site-state-item-count">{{ posts.length }}</span>
              <span class="site-state-item-name">posts</span>
            </router-link>
          </div>
        </nav>
      </div>

      <div
        class="back-to-top"
        :class="{ 'back-to-top-on': Math.round(percent) >= 5 }"
        role="button"
        aria-label="Back to top"
        tabindex="0"
        @click="backToTop"
        @keydown.enter="backToTop"
      >
        <FaIcon name="arrow-up" />
        <span>{{ Math.round(percent) }}%</span>
      </div>
    </div>
  </aside>
</template>
