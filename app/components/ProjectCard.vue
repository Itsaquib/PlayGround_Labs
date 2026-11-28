<script setup lang="ts">
import type { Project } from '~/data/portfolio'

defineProps<{ project: Project }>()
defineEmits<{ select: [project: Project] }>()
</script>

<template>
  <article class="project-card">
    <button class="project-open" :aria-label="'View ' + project.name + ' project details'" @click="$emit('select', project)">
      <ProjectVisual :kind="project.visual" />
      <div class="project-card-content">
        <span class="project-category">{{ project.category }}</span>
        <div class="project-title-row"><h3>{{ project.name }}</h3><span class="project-open-icon"><AppIcon name="plus" :size="22" /></span></div>
        <p>{{ project.tagline }}</p>
        <div class="tag-list"><span v-for="tool in project.stack.slice(0, 4)" :key="tool" class="tag">{{ tool }}</span></div>
      </div>
    </button>
  </article>
</template>
