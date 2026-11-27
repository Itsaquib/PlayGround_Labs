<script setup lang="ts">
import { playgroundGames } from '~/data/playground'

useSeoMeta({
  title: 'Playground — Aquib Shakeel',
  description: 'A little room to play. Mini web games and interactive experiments by Aquib Shakeel, starting with Paint Mixer.',
  ogTitle: 'The Playground — Aquib Shakeel',
  ogDescription: 'Mini games, small experiments, and a little creative curiosity. Try Paint Mixer.',
})
useScrollReveal()
</script>

<template>
  <main id="main-content" class="playground-page">
    <section class="container playground-hero" aria-labelledby="playground-title">
      <NuxtLink class="back-link" to="/">Back to portfolio</NuxtLink>
      <div class="playground-heading">
        <div><p class="eyebrow accent-text">LESS BUSINESS. MORE CURIOSITY.</p><h1 id="playground-title">The playground<span>.</span></h1><p>A little room to play, experiment, and see what happens.<br>Pick a game and follow your curiosity.</p></div>
        <span class="playground-heading-art" aria-hidden="true">✳</span>
      </div>
      <div class="playground-toolbar"><span><AppIcon name="game" :size="19" />The collection</span><span>{{ playgroundGames.length }} {{ playgroundGames.length === 1 ? 'game' : 'games' }}</span></div>
      <div v-if="playgroundGames.length" class="games-grid">
        <NuxtLink v-for="game in playgroundGames" :key="game.id" :to="game.path" class="game-card"><AppIcon name="game" :size="36" /><span class="eyebrow">{{ game.category }}</span><h2>{{ game.title }}</h2><p>{{ game.description }}</p><span class="button button-light">Play game</span></NuxtLink>
      </div>
      <div v-else class="playground-empty">
        <div class="empty-grid" aria-hidden="true" />
        <span class="empty-floating-code floating-one" aria-hidden="true">&lt;/&gt;</span><span class="empty-floating-code floating-two" aria-hidden="true">+</span><span class="empty-floating-code floating-three" aria-hidden="true">{ }</span>
        <div class="empty-controller" aria-hidden="true"><AppIcon name="game" :size="86" /></div>
        <span class="coming-soon-label">COMING SOON</span>
        <h2>Good things are loading.</h2>
        <p>The first game hasn’t landed yet.<br>This is where small ideas will come out to play.</p>
        <NuxtLink class="button button-light" to="/#work">Explore my work in the meantime <AppIcon name="layers" :size="18" /></NuxtLink>
      </div>
      <div class="playground-bottom-note"><span>Built for the fun of building.</span><span>Stay curious.</span></div>
    </section>
    <section class="container playground-outro" data-reveal><AppIcon name="code" :size="26" /><p>Sometimes the best way to learn<br>is to <span>make something playful.</span></p></section>
  </main>
</template>
