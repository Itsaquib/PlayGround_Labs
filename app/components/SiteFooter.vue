<script setup lang="ts">
import { profile } from '~/data/portfolio'
</script>

<template>
  <footer class="site-footer">
    <div class="container footer-inner">
      <NuxtLink class="footer-name" to="/">Aquib Shakeel<span>.</span></NuxtLink>
      <p>Built with Nuxt. Made with intention.</p>
      <div class="footer-links">
        <a :href="profile.github" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)"><AppIcon name="github" :size="18" />GitHub</a>
        <a :href="profile.linkedin" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)"><AppIcon name="linkedin" :size="18" />LinkedIn</a>
      </div>
    </div>
  </footer>
</template>
