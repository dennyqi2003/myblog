<script setup>
// The category tree in the left column of a post (minimal skin, wide
// screens). It starts opened down to the category the post is filed in; after
// that every category opens and closes on its own click, so several branches
// can be open at once. The state stays in this component (not in the URL).
// Opening another post also opens that post's branch, leaving the rest as the
// reader left them.
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { byHash, postsDirectlyUnder, tagTree } from '../data.js'
import TagNode from './TagNode.vue'

const route = useRoute()

const postPath = computed(() => byHash.get(route.params.hash)?.tags.join('/') ?? '')

/** The path and every category above it: 'a/b/c' -> ['a', 'a/b', 'a/b/c']. */
const branchOf = (path) =>
  path ? path.split('/').map((_, i, parts) => parts.slice(0, i + 1).join('/')) : []

const openSet = ref(new Set(branchOf(postPath.value)))

watch(postPath, (path) => {
  openSet.value = new Set([...openSet.value, ...branchOf(path)])
})

function toggle(path) {
  const next = new Set(openSet.value)
  if (next.has(path)) next.delete(path)
  else next.add(path)
  openSet.value = next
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
        :open-set="openSet"
        :direct="postsDirectlyUnder"
        :indent="12"
        @toggle="toggle"
      />
    </ul>
  </nav>
</template>
