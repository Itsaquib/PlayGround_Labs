<script setup lang="ts">
import { experience, profile, projects, skillGroups, type Project, type ProjectCategory } from '~/data/portfolio'

useSeoMeta({
  title: 'Aquib Shakeel — Senior Software Developer',
  description: 'Senior software developer in Pune, India. Explore my work in Vue.js, Nuxt.js, Node.js, real-time systems, and enterprise applications.',
  ogTitle: 'Aquib Shakeel — Thoughtful code. Meaningful experiences.',
  ogDescription: 'Six years of web development, from responsive interfaces to production systems. Vue.js, Nuxt.js, and Node.js.',
  ogType: 'website',
})
useScrollReveal()

const categories = ['All work', 'Full-stack', 'Real-time', 'Commerce'] as const
const selectedCategory = ref<'All work' | ProjectCategory>('All work')
const selectedProject = ref<Project | null>(null)
const filteredProjects = computed(() => selectedCategory.value === 'All work' ? projects : projects.filter(project => project.category === selectedCategory.value))
const copyStatus = ref('')
let copyTimer: ReturnType<typeof setTimeout> | undefined

async function copyEmail() {
  clearTimeout(copyTimer)
  try {
    await navigator.clipboard.writeText(profile.email)
    copyStatus.value = 'Email copied to clipboard.'
  } catch {
    copyStatus.value = 'Copy unavailable. You can select the email address or use the email link.'
  }
  copyTimer = setTimeout(() => { copyStatus.value = '' }, 5000)
}
onBeforeUnmount(() => clearTimeout(copyTimer))
</script>

<template>
  <main id="main-content">
    <section id="intro" class="hero container" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow hero-eyebrow"><span class="eyebrow-line" />{{ profile.role }}</p>
        <h1 id="hero-title">Thoughtful code.<br>Meaningful<br><span>experiences.</span></h1>
        <p class="hero-description">Hi, I’m Aquib. I turn complex problems into reliable, intuitive web applications — from the first interaction to the systems behind it.</p>
        <div class="hero-actions">
          <a class="button button-light" href="#work">Explore my work <AppIcon name="layers" :size="18" /></a>
          <a class="button button-outline" :href="profile.resume" download>Download résumé <AppIcon name="download" :size="18" /></a>
        </div>
        <div class="hero-location"><AppIcon name="location" :size="16" /><span>{{ profile.location }}</span><span class="location-divider" /><span>Vue.js &amp; Node.js specialist</span></div>
      </div>
      <HeroVisual />
      <div class="hero-footnote"><span>GOOD SOFTWARE IS BUILT WITH INTENTION.</span><span class="scroll-note"><span class="scroll-mouse" />SCROLL TO EXPLORE</span></div>
    </section>

    <div class="proof-strip">
      <div class="container proof-inner">
        <div class="proof-item"><strong>6<span> years</span></strong><span>Building for the web</span></div>
        <div class="proof-item"><strong>5<span>+ years</span></strong><span>With the Vue.js ecosystem</span></div>
        <div class="proof-item"><strong>4–6<span> engineers</span></strong><span>Led as a development team lead</span></div>
        <div class="proof-note"><span class="small-code">&lt;/&gt;</span><span>Frontend detail.<br>Full-stack perspective.</span></div>
      </div>
    </div>

    <section id="work" class="section container" aria-labelledby="work-title">
      <div class="section-heading" data-reveal>
        <div><p class="eyebrow accent-text">A FEW THINGS I’VE BUILT</p><h2 id="work-title">Selected work<span class="accent-text">.</span></h2></div>
        <p>Real applications. Complex challenges.<br>Thoughtful solutions at every layer.</p>
      </div>
      <div class="work-toolbar" data-reveal>
        <div class="filter-list" role="group" aria-label="Filter projects">
          <button v-for="category in categories" :key="category" class="filter-button" :class="{ selected: selectedCategory === category }" :aria-pressed="selectedCategory === category" @click="selectedCategory = category">{{ category }}<span v-if="category === 'All work'">{{ projects.length }}</span></button>
        </div>
        <span class="project-count" aria-live="polite" aria-atomic="true">{{ filteredProjects.length }} projects</span>
      </div>
      <TransitionGroup tag="div" name="projects" class="project-grid">
        <article v-for="project in filteredProjects" :key="project.id" class="project-card">
          <button class="project-open" :aria-label="'View ' + project.name + ' project details'" @click="selectedProject = project">
            <ProjectVisual :kind="project.visual" />
            <div class="project-card-content">
              <span class="project-category">{{ project.category }}</span>
              <div class="project-title-row"><h3>{{ project.name }}</h3><span class="project-open-icon"><AppIcon name="plus" :size="22" /></span></div>
              <p>{{ project.tagline }}</p>
              <div class="tag-list"><span v-for="tool in project.stack.slice(0, 4)" :key="tool" class="tag">{{ tool }}</span></div>
            </div>
          </button>
        </article>
      </TransitionGroup>
      <ProjectDialog :project="selectedProject" @close="selectedProject = null" />
    </section>

    <section id="experience" class="experience-section section" aria-labelledby="experience-title">
      <div class="container experience-layout">
        <div class="experience-intro" data-reveal>
          <p class="eyebrow accent-text">THE JOURNEY SO FAR</p>
          <h2 id="experience-title">Built on<br>experience<span class="accent-text">.</span></h2>
          <p>From crafting responsive websites to leading teams and building production systems.</p>
          <a class="text-link" :href="profile.resume" download>Get the full résumé <AppIcon name="download" :size="18" /></a>
        </div>
        <div class="experience-list" data-reveal>
          <details v-for="(job, index) in experience" :key="job.company + job.role" class="experience-item" :open="index === 0">
            <summary>
              <span class="timeline-marker" />
              <span class="experience-summary">
                <span class="experience-meta"><span>{{ job.period }}</span><span v-if="index === 0" class="current-label">CURRENT</span></span>
                <span class="experience-role">{{ job.role }}</span>
                <span class="experience-company">{{ job.shortName }}<span class="company-separator">/</span>{{ job.location }}</span>
              </span>
              <span class="experience-expand"><AppIcon name="plus" :size="20" /></span>
            </summary>
            <div class="experience-detail">
              <p class="company-full">{{ job.company }}</p>
              <ul><li v-for="highlight in job.highlights" :key="highlight">{{ highlight }}</li></ul>
              <div class="tag-list"><span v-for="tool in job.stack" :key="tool" class="tag">{{ tool }}</span></div>
            </div>
          </details>
        </div>
      </div>
    </section>

    <section id="about" class="section container" aria-labelledby="about-title">
      <div class="about-layout" data-reveal>
        <div class="about-heading"><p class="eyebrow accent-text">A LITTLE ABOUT ME</p><h2 id="about-title">Curiosity drives.<br>Craft delivers<span class="accent-text">.</span></h2></div>
        <div class="about-copy">
          <p>I’m a software developer based in Pune with six years of experience building for the web. My work spans the Vue.js ecosystem, Node.js backends, and the details that make a complex interface feel straightforward.</p>
          <p>I enjoy owning a feature from system design through deployment, sharing knowledge with a team, and making applications faster and more reliable.</p>
          <div class="education"><span class="education-label">THE FOUNDATION</span><strong>B.Tech in Computer Science</strong><span>IEC College of Engineering and Technology, Noida</span><span class="education-date">2015 — 2019 · First Division</span></div>
        </div>
      </div>
      <div class="skills-heading" data-reveal><h3>A toolkit for the whole picture.</h3><span>THE TOOLS BEHIND THE WORK</span></div>
      <div class="skills-grid" data-reveal>
        <div v-for="group in skillGroups" :key="group.title" class="skill-group">
          <span class="skill-icon"><AppIcon :name="group.icon" :size="24" /></span>
          <h3>{{ group.title }}</h3><p>{{ group.description }}</p>
          <ul class="skill-tags"><li v-for="skill in group.skills" :key="skill">{{ skill }}</li></ul>
        </div>
      </div>
    </section>

    <section class="container playground-teaser" aria-labelledby="playground-teaser-title" data-reveal>
      <div class="teaser-graphic" aria-hidden="true"><AppIcon name="game" :size="78" /><span class="teaser-plus">+</span><span class="teaser-star">✳</span></div>
      <div class="teaser-copy"><p class="eyebrow">A LITTLE ROOM TO PLAY</p><h2 id="playground-teaser-title">Serious about code.<br>Curious about what’s next.</h2><p>A space for mini games and small web experiments. The playground is taking shape.</p></div>
      <NuxtLink class="button button-outline" to="/playground">Visit the Playground <AppIcon name="game" :size="20" /></NuxtLink>
    </section>

    <section id="contact" class="contact-section container" aria-labelledby="contact-title" data-reveal>
      <p class="eyebrow accent-text">HAVE SOMETHING IN MIND?</p>
      <h2 id="contact-title">Let’s build<br><span>something good.</span></h2>
      <p>A project, a conversation, or a new challenge.<br>I’d love to hear about it.</p>
      <div class="contact-actions">
        <a class="contact-email" :href="'mailto:' + profile.email">{{ profile.email }}</a>
        <button class="icon-button copy-button" aria-label="Copy email address" @click="copyEmail"><AppIcon :name="copyStatus.startsWith('Email copied') ? 'check' : 'copy'" :size="19" /></button>
      </div>
      <p class="copy-status" role="status">{{ copyStatus }}</p>
      <div class="contact-socials"><a :href="profile.linkedin" target="_blank" rel="noopener noreferrer">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a><span>/</span><a :href="profile.github" target="_blank" rel="noopener noreferrer">GitHub<span class="sr-only"> (opens in a new tab)</span></a></div>
    </section>
  </main>
</template>
