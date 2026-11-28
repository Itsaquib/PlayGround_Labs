<script setup lang="ts">
import { profile } from '~/data/portfolio'

const route = useRoute()
const menuOpen = ref(false)
const activeSection = ref('')
const menuButton = useTemplateRef<HTMLButtonElement>('menuButton')
let observer: IntersectionObserver | undefined
let observeTimer: ReturnType<typeof setTimeout> | undefined
const links = [
  { label: 'Work', to: '/#work', id: 'work' },
  { label: 'Projects', to: '/projects', id: 'projects' },
  { label: 'Experience', to: '/#experience', id: 'experience' },
  { label: 'About', to: '/#about', id: 'about' },
  { label: 'Playground', to: '/playground', id: 'playground' },
]

function observeSections() {
  observer?.disconnect()
  if (route.path !== '/') return
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) activeSection.value = entry.target.id
    }
  }, { rootMargin: '-15% 0px -55% 0px' })
  document.querySelectorAll('#work, #experience, #about, #intro').forEach(section => observer?.observe(section))
}

function closeMenu(event: KeyboardEvent) {
  if (event.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    menuButton.value?.focus()
  }
}

function isActive(id: string) {
  if (id === 'projects') return route.path === '/projects'
  return id === 'playground' ? route.path.startsWith('/playground') : route.path === '/' && activeSection.value === id
}

watch(() => route.fullPath, () => {
  menuOpen.value = false
  clearTimeout(observeTimer)
  observeTimer = setTimeout(observeSections, 400)
})
onMounted(() => {
  observeSections()
  document.addEventListener('keydown', closeMenu)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  clearTimeout(observeTimer)
  document.removeEventListener('keydown', closeMenu)
})
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <NuxtLink class="wordmark" to="/" aria-label="Aquib Shakeel home">
        <span class="brand-symbol" aria-hidden="true"><span /><span /><span /><span /></span>
        aquib<span class="brand-period">.</span>
      </NuxtLink>
      <nav class="desktop-nav" aria-label="Main navigation">
        <NuxtLink v-for="link in links" :key="link.id" :to="link.to" :class="{ active: isActive(link.id) }" :aria-current="isActive(link.id) ? (link.id === 'playground' || link.id === 'projects' ? 'page' : 'location') : undefined">
          {{ link.label }}<span v-if="link.id === 'playground'" class="nav-lab">LAB</span>
        </NuxtLink>
      </nav>
      <a class="header-contact" :href="'mailto:' + profile.email">Let’s talk <AppIcon name="mail" :size="16" /></a>
      <button ref="menuButton" class="icon-button mobile-menu-toggle" :aria-expanded="menuOpen" aria-controls="mobile-navigation" :aria-label="menuOpen ? 'Close navigation' : 'Open navigation'" @click="menuOpen = !menuOpen">
        <AppIcon :name="menuOpen ? 'close' : 'menu'" />
      </button>
    </div>
    <nav v-if="menuOpen" id="mobile-navigation" class="mobile-nav" aria-label="Mobile navigation">
      <NuxtLink v-for="link in links" :key="link.id" :to="link.to" :aria-current="isActive(link.id) ? (link.id === 'playground' || link.id === 'projects' ? 'page' : 'location') : undefined" @click="menuOpen = false">{{ link.label }}</NuxtLink>
      <a :href="'mailto:' + profile.email" @click="menuOpen = false">Let’s talk</a>
    </nav>
  </header>
</template>
