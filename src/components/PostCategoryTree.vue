<script setup>
// The category tree in the left column of a post (minimal skin, wide
// screens), opened down to the category the post is filed in. It works like
// the Categories page — one branch open at a time, clicking an open category
// closes it — but keeps its state to itself rather than in the URL, and goes
// back to the post's own branch whenever another post is opened.
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { byHash, postsDirectlyUnder, tagTree } from '../data.js'
import TagNode from './TagNode.vue'

const route = useRoute()

const postPath = computed(() => byHash.get(route.params.hash)?.tags.join('/') ?? '')
const openPath = ref(postPath.value)

watch(postPath, (path) => {
  openPath.value = path
})

const parentOf = (path) => path.split('/').slice(0, -1).join('/')

function toggle(path) {
  const isOpen = openPath.value === path || openPath.value.startsWith(`${path}/`)
  openPath.value = isOpen ? parentOf(path) : path
}
</script>

<template>
  <nav class="side-tree" aria-label="Categories">
    <router-link class="side-tree-title" to="/categories/">Categories</router-link>
    <ul class="tag-tree tag-tree-root">
      <TagNode
        v-for="node in tagTree"
        :key="node.path"
        :node="node"
        :open-path="openPath"
        :direct="postsDirectlyUnder"
        :indent="12"
        @toggle="toggle"
      />
    </ul>
  </nav>
</template>
