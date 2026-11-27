<script setup lang="ts">
import type { NuxtError } from '#app'
defineProps<{ error: NuxtError }>()
</script>

<template>
  <main class="error-page">
    <p class="eyebrow accent-text">{{ error.statusCode === 404 ? 'PAGE NOT FOUND' : 'SOMETHING WENT WRONG' }}</p>
    <h1>{{ error.statusCode === 404 ? 'A little off the path.' : 'Let’s try that again.' }}</h1>
    <p>{{ error.statusCode === 404 ? 'The page you’re looking for isn’t here. There’s plenty to explore back at the portfolio.' : 'This page couldn’t load. Head back to the portfolio to continue.' }}</p>
    <button class="button button-light" @click="clearError({ redirect: '/' })">Back to portfolio</button>
  </main>
</template>
