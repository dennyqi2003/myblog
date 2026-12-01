import { createApp } from './app.js'
import './styles/index.css'
import 'katex/dist/katex.min.css'
// Body fonts for systems without San Francisco / PingFang (see --font-sans).
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-sc'

const { app, router } = createApp()
router.isReady().then(() => app.mount('#app'))
