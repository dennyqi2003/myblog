<script setup>
// The switches in the bottom-right corner: day/night, and — only while
// site.skinSwitch is on — minimal (the default) or classic skin and, in the
// classic skin, a background picture (night mode is offered only while the
// picture is off). All three states live on <html> (data-skin, data-bg,
// data-theme), which an inline script in index.html sets before first paint;
// this component flips them and remembers the choice.
import { onMounted, ref } from 'vue'
import { site } from '../site.js'
import FaIcon from './FaIcon.vue'

const bgOn = ref(false)
const dark = ref(false)
const minimal = ref(false)

onMounted(() => {
  const root = document.documentElement
  bgOn.value = root.dataset.bg === 'on'
  dark.value = root.dataset.theme === 'dark'
  minimal.value = root.dataset.skin === 'minimal'
})

function remember(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode — the switch still works for this visit */
  }
}

function toggleBg() {
  bgOn.value = !bgOn.value
  const root = document.documentElement
  if (bgOn.value) root.dataset.bg = 'on'
  else delete root.dataset.bg
  remember('bg', bgOn.value ? 'on' : 'off')
}

/** The minimal skin has no background picture, so turning it on also turns
 *  the picture off. */
function toggleSkin() {
  minimal.value = !minimal.value
  const root = document.documentElement
  if (minimal.value) {
    root.dataset.skin = 'minimal'
    if (bgOn.value) toggleBg()
  } else {
    delete root.dataset.skin
  }
  remember('look', minimal.value ? 'minimal' : 'classic')
}

function toggleTheme() {
  dark.value = !dark.value
  const root = document.documentElement
  if (dark.value) root.dataset.theme = 'dark'
  else delete root.dataset.theme
  remember('theme', dark.value ? 'dark' : 'light')
}
</script>

<template>
  <div class="corner-buttons">
    <Transition name="corner">
      <button
        v-if="!bgOn"
        class="corner-button"
        type="button"
        :aria-pressed="dark"
        :title="dark ? 'Day mode' : 'Night mode'"
        aria-label="Toggle night mode"
        @click="toggleTheme"
      >
        <FaIcon :name="dark ? 'sun' : 'moon'" />
      </button>
    </Transition>
    <!-- The skin and background switches are hidden while site.skinSwitch is
         off; only day/night is offered. -->
    <button
      v-if="site.skinSwitch"
      class="corner-button"
      type="button"
      :aria-pressed="minimal"
      :title="minimal ? 'Classic skin' : 'Minimal skin'"
      aria-label="Toggle minimal skin"
      @click="toggleSkin"
    >
      <FaIcon name="columns" />
    </button>
    <button
      v-if="site.skinSwitch && !minimal"
      class="corner-button"
      type="button"
      :aria-pressed="bgOn"
      :title="bgOn ? 'Hide background' : 'Show background'"
      aria-label="Toggle background image"
      @click="toggleBg"
    >
      <FaIcon name="image" />
    </button>
  </div>
</template>
