const baseURL = process.env.NUXT_APP_BASE_URL || '/'
export default defineNuxtConfig({
  compatibilityDate: '2026-11-24',
  // Ignore machine-wide DEBUG flags when building deployable server output.
  debug: false,
  devtools: { enabled: false },
  nitro: { debug: false, timing: false },
  css: [
    '@fontsource-variable/dm-sans',
    '@fontsource-variable/manrope',
    '~/assets/css/main.css',
  ],
  typescript: { strict: true },
  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Aquib Shakeel — Senior Software Developer',
      meta: [
        { name: 'theme-color', content: '#111311' },
        { name: 'description', content: 'Aquib Shakeel is a senior software developer in Pune, India, building thoughtful web applications with Vue.js, Nuxt.js, and Node.js.' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: `${baseURL.replace(/\/$/, '')}/favicon.svg` }],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },
  routeRules: {
    '/': { prerender: true },
    '/playground': { prerender: true },
  },
})
