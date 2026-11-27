<script setup lang="ts">
withDefaults(defineProps<{ name: string; size?: number }>(), { size: 20 })
const paths: Record<string, string> = {
  code: 'm8 7-5 5 5 5m8-10 5 5-5 5m-2-14-4 18',
  mail: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 2 9 6 9-6',
  download: 'M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M6 18 18 6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  location: 'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  layers: 'm12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  terminal: 'M3 4h18v16H3V4Zm4 4 4 4-4 4m6 0h4',
  game: 'M7 7h10c3 0 5 10 3 11-2 1-4-3-5-3H9c-1 0-3 4-5 3C2 17 4 7 7 7Zm0 3v4m-2-2h4m6-1h.01m3 2h.01M10 7V4h4',
  copy: 'M9 9h12v12H9V9ZM5 15H3V3h12v2',
  check: 'm5 12 4 4L19 6',
  chevron: 'm6 9 6 6 6-6',
  linkedin: 'M6 9v12M6 4v.01M11 21V9h5a5 5 0 0 1 5 5v7m-10-7a5 5 0 0 1 5-5M3 9h6M3 21h6',
  github: 'M9 19c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-2.5c3-.3 6-1.5 6-5a4 4 0 0 0-1-3c.3-1 .3-2 0-3 0 0-1 0-3 1a10 10 0 0 0-6 0C8 4.5 7 4.5 7 4.5c-.3 1-.3 2 0 3a4 4 0 0 0-1 3c0 3.5 3 4.7 6 5A3.5 3.5 0 0 0 11 18v4',
}
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path :d="paths[name] || paths.code" />
  </svg>
</template>
