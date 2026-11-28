<script setup lang="ts">
import { projects, type Project, type ProjectCategory } from '~/data/portfolio'

useSeoMeta({
  title: 'All Projects — Aquib Shakeel',
  description: 'Explore Aquib Shakeel’s work across enterprise workflows, real-time systems, commerce, mortgage assets, and payments.',
})

const categories = ['All work', 'Full-stack', 'Real-time', 'Commerce', 'Browser Extensions'] as const
const selectedCategory = ref<'All work' | ProjectCategory>('All work')
const selectedProject = ref<Project | null>(null)
const filteredProjects = computed(() => selectedCategory.value === 'All work' ? projects : projects.filter(project => project.category === selectedCategory.value))
</script>

<template>
  <main id="main-content" class="container section projects-page">
    <NuxtLink class="back-link" to="/#work">Back to selected work</NuxtLink>
    <div class="section-heading projects-heading">
      <div><p class="eyebrow accent-text">THE FULL COLLECTION</p><h1>All projects<span class="accent-text">.</span></h1></div>
      <p>A broader view of the systems I’ve worked on.<br>Select a project to explore the details.</p>
    </div>
    <div class="work-toolbar">
      <div class="filter-list" role="group" aria-label="Filter projects">
        <button v-for="category in categories" :key="category" class="filter-button" :class="{ selected: selectedCategory === category }" :aria-pressed="selectedCategory === category" @click="selectedCategory = category">{{ category }}<span v-if="category === 'All work'">{{ projects.length }}</span></button>
      </div>
      <span class="project-count" aria-live="polite" aria-atomic="true">{{ filteredProjects.length }} {{ filteredProjects.length === 1 ? 'project' : 'projects' }}</span>
    </div>
    <h2 class="sr-only">Project collection</h2>
    <TransitionGroup tag="div" name="projects" class="project-grid">
      <ProjectCard v-for="project in filteredProjects" :key="project.id" :project="project" @select="selectedProject = $event" />
    </TransitionGroup>
    <ProjectDialog :project="selectedProject" @close="selectedProject = null" />
  </main>
</template>

<style scoped>
.projects-page { padding-top: 32px; }
.projects-heading { margin-top: 40px; }
h1 { font-size: clamp(2.6rem, 5vw, 4.5rem); font-weight: 550; letter-spacing: -.06em; line-height: 1.15; }
</style>
