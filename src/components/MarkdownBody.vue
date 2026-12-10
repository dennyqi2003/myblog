<script setup>
import { ref, toRef } from 'vue'
import { useContentEnhance } from '../composables/useContentEnhance.js'
import { useLinkPreview } from '../composables/useLinkPreview.js'

const props = defineProps({
  html: { type: String, default: '' },
})

const root = ref(null)
useContentEnhance(root, toRef(props, 'html'))
useLinkPreview(root)
</script>

<template>
  <div ref="root" class="markdown-body" v-html="html" />
</template>
