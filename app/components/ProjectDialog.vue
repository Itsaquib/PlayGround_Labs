<script setup lang="ts">
import type { Project } from '~/data/portfolio'

const props = defineProps<{ project: Project | null }>()
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
let previousFocus: HTMLElement | null = null
let previousOverflow = ''

function restorePage() {
  document.body.style.overflow = previousOverflow
  previousFocus?.focus({ preventScroll: true })
}

function onClose() {
  restorePage()
  emit('close')
}

function onBackdrop(event: MouseEvent) {
  const element = dialog.value
  if (!element || event.target !== element) return
  const bounds = element.getBoundingClientRect()
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) element.close()
}

watch(() => props.project, async (project) => {
  await nextTick()
  if (project && dialog.value && !dialog.value.open) {
    previousFocus = document.activeElement as HTMLElement | null
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.value.showModal()
  } else if (!project && dialog.value?.open) {
    dialog.value.close()
  }
})
onBeforeUnmount(() => {
  if (dialog.value?.open) restorePage()
})
</script>

<template>
  <dialog ref="dialog" class="project-dialog" aria-labelledby="project-title" @close="onClose" @click="onBackdrop">
    <template v-if="project">
      <div class="dialog-visual">
        <ProjectVisual :kind="project.visual" />
        <button class="icon-button dialog-close" aria-label="Close project details" autofocus @click="dialog?.close()"><AppIcon name="close" /></button>
      </div>
      <div class="dialog-content">
        <p class="eyebrow accent-text">{{ project.category }} · Project overview</p>
        <h2 id="project-title">{{ project.name }}</h2>
        <p class="dialog-description">{{ project.description }}</p>
        <h3>What I built</h3>
        <ul class="project-highlights"><li v-for="highlight in project.highlights" :key="highlight">{{ highlight }}</li></ul>
        <h3>The toolkit</h3>
        <div class="tag-list"><span v-for="tool in project.stack" :key="tool" class="tag">{{ tool }}</span></div>
        <template v-if="project.implementationNote">
          <h3>Implementation note</h3>
          <p class="dialog-description">{{ project.implementationNote }}</p>
        </template>
        <a v-if="project.sourceUrl" class="button button-outline project-source" :href="project.sourceUrl" target="_blank" rel="noopener noreferrer"><AppIcon name="github" :size="18" />View source on GitHub<span class="sr-only"> (opens in a new tab)</span></a>
      </div>
    </template>
  </dialog>
</template>

<style scoped>
.project-source { margin-top: 26px; }
</style>
