<script setup lang="ts">
// Spectral.js 3 has no declarations; keep its small interface typed here.
// @ts-expect-error No TypeScript declarations are shipped by this dependency.
import * as spectralModule from 'spectral.js'

interface PaintColor { OKLab: number[]; toString(): string }
const spectral = spectralModule as {
  Color: new (color: string) => PaintColor
  mix: (...paints: [PaintColor, number][]) => PaintColor
}

useSeoMeta({ title: 'Paint Mixer — Aquib Shakeel', description: 'Mix pigments, match the target, and build a streak. A paint-mixing color puzzle in the Playground.' })

const palette = [
  { name: 'Yellow', hex: '#FCD200' },
  { name: 'Magenta', hex: '#E53166' },
  { name: 'Blue', hex: '#3375DA' },
  { name: 'White', hex: '#F6F2E8' },
  { name: 'Black', hex: '#242424' },
]
const pigments = palette.map(paint => new spectral.Color(paint.hex))
const amounts = ref(palette.map(() => 0))
const phase = ref<'loading' | 'ready' | 'dropping' | 'stirring' | 'matched' | 'over'>('loading')
const score = ref(0)
const target = ref('')
const result = ref('')
let targetColor: PaintColor | null = null
const isMixing = computed(() => phase.value === 'dropping' || phase.value === 'stirring')
const controlsLocked = computed(() => phase.value !== 'ready')
const total = computed(() => amounts.value.reduce((sum, amount) => sum + amount, 0))
const selected = computed(() => palette.map((paint, index) => ({ ...paint, amount: amounts.value[index] || 0, index })).filter(paint => paint.amount > 0))
const message = computed(() => ({
  loading: 'Setting up your paints…', ready: 'Choose your amounts. The recipe is yours to discover.',
  dropping: 'Adding your paints…', stirring: 'Stirring for five seconds…',
  matched: 'A close match! +1 point. Your next round is coming…',
  over: 'Not quite a match. Your run is complete.',
})[phase.value])
const timers = new Set<ReturnType<typeof setTimeout>>()
const instructionsDialog = useTemplateRef<HTMLDialogElement>('instructionsDialog')
const instructionsButton = useTemplateRef<HTMLButtonElement>('instructionsButton')
let previousOverflow = ''

function openInstructions() {
  if (!instructionsDialog.value || instructionsDialog.value.open) return
  previousOverflow = document.body.style.overflow
  instructionsDialog.value.showModal()
  document.body.style.overflow = 'hidden'
}

function onInstructionsClose() {
  document.body.style.overflow = previousOverflow
  instructionsButton.value?.focus({ preventScroll: true })
}

function onInstructionsBackdrop(event: MouseEvent) {
  const dialog = instructionsDialog.value
  if (!dialog || event.target !== dialog) return
  const bounds = dialog.getBoundingClientRect()
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
}

function later(callback: () => void, delay: number) {
  const timer = setTimeout(() => { timers.delete(timer); callback() }, delay)
  timers.add(timer)
}

function mixRecipe(recipe: number[]): PaintColor {
  return spectral.mix(...recipe.flatMap((amount, index): [PaintColor, number][] => amount > 0 ? [[pigments[index]!, amount]] : []))
}

function nextRound() {
  // Targets use the exact same pigments, 0–8 range, integer steps, and mixer.
  // Generate on the client and discard the recipe; never serialize or display it.
  const recipe = palette.map(() => 0)
  const choices = palette.map((_, index) => ({ index, random: Math.random() })).sort((a, b) => a.random - b.random)
  for (const choice of choices.slice(0, 2 + Math.floor(Math.random() * 2))) recipe[choice.index] = 1 + Math.floor(Math.random() * 8)
  targetColor = mixRecipe(recipe)
  target.value = targetColor.toString()
  result.value = ''
  amounts.value = palette.map(() => 0)
  phase.value = 'ready'
}

function mixPaint() {
  if (controlsLocked.value || total.value === 0 || !targetColor) return
  const mixed = mixRecipe([...amounts.value])
  const targetLab = new spectral.Color(target.value).OKLab
  const mixedHex = mixed.toString()
  const mixedLab = new spectral.Color(mixedHex).OKLab
  // Compare the displayed, gamut-mapped colors in perceptually uniform OKLab.
  const distance = Math.hypot(...targetLab.map((channel, index) => channel - mixedLab[index]!))
  phase.value = 'dropping'
  later(() => {
    phase.value = 'stirring'
    later(() => {
      result.value = mixedHex
      if (distance <= 0.055) {
        score.value++
        phase.value = 'matched'
        later(nextRound, 2200)
      } else phase.value = 'over'
    }, 5000)
  }, 1000)
}

function playAgain() {
  if (phase.value !== 'over') return
  score.value = 0
  nextRound()
}

onMounted(nextRound)
onBeforeUnmount(() => {
  for (const timer of timers) clearTimeout(timer)
  if (instructionsDialog.value?.open) document.body.style.overflow = previousOverflow
})
</script>

<template>
  <main id="main-content" class="playground-page paint-mixer">
    <section class="container mixer-section" aria-labelledby="mixer-title">
      <div class="mixer-page-links">
        <NuxtLink class="back-link" to="/playground">Back to Playground</NuxtLink>
        <button ref="instructionsButton" class="button button-outline" type="button" aria-haspopup="dialog" aria-controls="paint-instructions" @click="openInstructions">Instructions</button>
      </div>
      <div class="mixer-heading">
        <div><p class="eyebrow accent-text">A LITTLE COLOR INTUITION</p><h1 id="mixer-title">Paint Mixer<span class="accent-text">.</span></h1></div>
        <div class="scoreboard" aria-live="polite" aria-atomic="true"><span>Score</span><strong>{{ score }}</strong></div>
      </div>
      <p class="mixer-intro">Mix the pigments to match the target. Close colors count. One miss ends your run.</p>

      <dialog id="paint-instructions" ref="instructionsDialog" class="project-dialog instruction-card" aria-labelledby="how-to-play-title" @close="onInstructionsClose" @click="onInstructionsBackdrop">
        <div class="instruction-heading">
          <h2 id="how-to-play-title">How to play</h2>
          <button class="icon-button" type="button" aria-label="Close instructions" autofocus @click="instructionsDialog?.close()"><AppIcon name="close" /></button>
        </div>
        <div class="instruction-columns">
          <div>
            <h3>Find your match</h3>
            <ol>
              <li>Study the target swatch. Set each pigment to 0–8 parts using the sliders; leave colors you don’t need at zero.</li>
              <li>Click <strong>Mix Paint</strong>. Your paints drop into the bucket, stir for five seconds, then appear beside the target. Controls stay locked while mixing.</li>
              <li>A visually close match earns one point and starts the next round. Your first miss ends the run. Choose <strong>Play Again</strong> to start fresh.</li>
            </ol>
          </div>
          <div>
            <h3>A few color clues</h3>
            <ul>
              <li>Try yellow + blue for greens, magenta + blue for purples, and yellow + magenta for oranges.</li>
              <li>White makes a mix lighter and more pastel. Black darkens it, so start with a small amount.</li>
              <li>Think in ratios: 2 parts + 2 parts makes the same color as 4 parts + 4 parts of the same pigments.</li>
              <li>Start with two pigments and adjust one part at a time before mixing. Adding every color can make a muddy result.</li>
            </ul>
          </div>
        </div>
      </dialog>

      <div class="mixer-workspace">
        <div class="mixing-bench" :aria-busy="isMixing">
          <div class="swatch-pair">
            <figure><div class="paint-swatch" :style="{ background: target || 'var(--surface)' }" role="img" aria-label="Target paint color" /><figcaption>Target paint</figcaption></figure>
            <figure><div class="paint-swatch result-swatch" :class="{ unrevealed: !result }" :style="result ? { background: result } : {}" role="img" :aria-label="result ? 'Your mixed paint color' : 'Your mix is not revealed yet'"><span v-if="!result" aria-hidden="true">?</span></div><figcaption>Your mix</figcaption></figure>
          </div>
          <div class="bucket-stage" :class="phase" aria-hidden="true">
            <div v-if="phase === 'dropping'" class="paint-drops"><span v-for="(paint, index) in selected" :key="paint.name" class="paint-drop" :style="{ '--paint': paint.hex, '--offset': `${(index - (selected.length - 1) / 2) * 30}px`, animationDelay: `${index * 100}ms` }" /></div>
            <div class="stir-stick" />
            <div class="bucket"><div class="bucket-paint"><span v-for="paint in selected" :key="paint.name" :style="{ background: paint.hex, flex: paint.amount }" /></div><span class="bucket-mark">MIX / PLAY</span></div>
            <div class="bucket-shadow" />
          </div>
          <div v-if="phase === 'stirring'" class="stir-progress" aria-hidden="true"><span /></div>
          <p class="mix-status" role="status" aria-live="polite" aria-atomic="true">{{ message }}</p>
          <div v-if="phase === 'over'" class="run-result"><h2>Final score: {{ score }}</h2><button class="button button-light" @click="playAgain">Play Again</button></div>
        </div>

        <form class="palette-panel" @submit.prevent="mixPaint">
          <fieldset :disabled="controlsLocked">
            <legend>Your palette</legend>
            <p id="palette-help">Add 0–8 parts of each pigment. Sliders move one part at a time.</p>
            <div v-for="(paint, index) in palette" :key="paint.name" class="paint-control" :style="{ '--pigment': paint.hex }">
              <label :for="`paint-${index}`"><span class="pigment-chip" aria-hidden="true" />{{ paint.name }}<output :for="`paint-${index}`">{{ amounts[index] }} parts</output></label>
              <input :id="`paint-${index}`" v-model.number="amounts[index]" type="range" min="0" max="8" step="1" :aria-valuetext="`${amounts[index]} parts`" aria-describedby="palette-help">
            </div>
            <div class="palette-total"><span>Total paint</span><span>{{ total }} parts</span></div>
            <button class="button button-light mix-button" type="submit" :disabled="!total">{{ isMixing ? 'Mixing…' : 'Mix Paint' }}<AppIcon name="layers" :size="18" /></button>
          </fieldset>
        </form>
      </div>
      <p class="mixer-note">A good eye beats a perfect recipe. Pigment mixing powered by <a href="https://github.com/rvanwijnen/spectral.js" target="_blank" rel="noopener noreferrer">Spectral.js<span class="sr-only"> (opens in a new tab)</span></a>.</p>
    </section>
  </main>
</template>

<style scoped>
.mixer-section { padding-block: 30px 60px; }
.mixer-page-links { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.mixer-heading { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-top: 28px; }
h1 { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 550; letter-spacing: -.06em; line-height: 1.2; margin-top: 8px; }
.mixer-intro { margin-top: 16px; color: var(--muted); max-width: 600px; }
.scoreboard { display: flex; flex-direction: column; align-items: center; min-width: 95px; padding: 10px 20px; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; }
.scoreboard span { font-size: .875rem; color: var(--muted); }
.scoreboard strong { font-family: var(--heading); font-size: 2rem; color: var(--sage); line-height: 1.4; }
.mixer-workspace { display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px; margin-top: 30px; }
.mixing-bench, .palette-panel, .instruction-card { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 30px; }
.instruction-card { width: min(860px, calc(100% - 40px)); }
.instruction-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 20px; }
.instruction-card h2 { font-size: 1.4rem; }
.instruction-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
.instruction-card h3 { font-size: 1rem; font-weight: 550; color: var(--sage); }
.instruction-card ol, .instruction-card ul { margin: 12px 0 0; padding-left: 20px; color: var(--muted); font-size: .9375rem; }
.instruction-card li + li { margin-top: 10px; }
.instruction-card li::marker { color: var(--accent); }
.instruction-card strong { color: var(--ink); font-weight: 550; }
.mixing-bench { display: flex; flex-direction: column; align-items: center; }
.swatch-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; width: 100%; max-width: 400px; }
figure { margin: 0; min-width: 0; }
.paint-swatch { height: 140px; border-radius: 8px; border: 1px solid #ffffff33; box-shadow: inset 0 0 28px #ffffff0c; }
figcaption { margin-top: 10px; font-size: .875rem; color: var(--muted); text-align: center; }
.result-swatch.unrevealed { display: grid; place-items: center; border: 1px dashed #6d7c5c; background: var(--bg); color: var(--faint); font-family: var(--heading); font-size: 2.2rem; }
.bucket-stage { position: relative; width: 230px; height: 190px; margin-top: 18px; }
.bucket { position: absolute; width: 136px; height: 103px; left: 47px; bottom: 14px; border: 2px solid #87917c; border-top: 5px solid #bbc5af; border-radius: 8px 8px 29px 29px; background: linear-gradient(100deg, #48533d, #252f20); overflow: hidden; z-index: 2; }
.bucket-paint { display: flex; height: 20px; margin-top: -3px; border-radius: 50%; background: #151c11; overflow: hidden; }
.bucket-paint > span { opacity: 0; }
.dropping .bucket-paint > span, .stirring .bucket-paint > span, .matched .bucket-paint > span, .over .bucket-paint > span { opacity: 1; }
.bucket-mark { display: block; text-align: center; margin-top: 23px; font-size: .75rem; letter-spacing: .12em; color: #d0d8c7; }
.stir-stick { position: absolute; width: 9px; height: 102px; left: 106px; bottom: 69px; border-radius: 4px; background: #d0ad7f; transform: rotate(18deg); transform-origin: center 85%; z-index: 1; }
.bucket-shadow { position: absolute; bottom: 6px; left: 35px; width: 160px; height: 15px; background: #05080355; border-radius: 50%; }
.paint-drop { position: absolute; top: 0; left: calc(50% + var(--offset)); width: 12px; height: 23px; border-radius: 50% 50% 45% 45%; background: var(--paint); opacity: 0; animation: paint-fall .5s ease-in 1 forwards; }
@keyframes paint-fall { 0% { transform: translateY(0) scale(.7); opacity: 1; } 80% { opacity: 1; } 100% { transform: translateY(90px) scale(1.2,.5); opacity: 0; } }
.stirring .stir-stick { animation: stir .55s ease-in-out infinite; }
@keyframes stir { 0%,100% { transform: translateX(-17px) rotate(-16deg); } 50% { transform: translateX(17px) rotate(24deg); } }
.stirring .bucket-paint { animation: swirl .8s ease-in-out infinite alternate; }
@keyframes swirl { to { transform: scaleX(-1); filter: blur(3px); } }
.stir-progress { width: 140px; height: 3px; border-radius: 3px; background: var(--line); overflow: hidden; margin-block: 5px 12px; }
.stir-progress span { display: block; height: 100%; background: var(--accent); transform-origin: left; animation: stir-time 5s linear forwards; }
@keyframes stir-time { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.mix-status { font-size: .9375rem; color: var(--sage); text-align: center; min-height: 3em; max-width: 380px; }
.run-result { text-align: center; margin-top: 10px; }
.run-result h2 { font-size: 1.5rem; margin-bottom: 18px; }
fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
legend { font-family: var(--heading); font-size: 1.4rem; letter-spacing: -.035em; padding: 0; }
#palette-help { color: var(--muted); font-size: .875rem; margin-top: 8px; }
.paint-control { margin-top: 22px; }
.paint-control label { display: flex; align-items: center; gap: 9px; font-size: .9375rem; }
.pigment-chip { width: 17px; height: 17px; border: 1px solid #ffffff55; border-radius: 50%; background: var(--pigment); }
output { margin-left: auto; color: var(--muted); font-size: .875rem; }
input[type=range] { display: block; width: 100%; height: 28px; margin: 6px 0 0; accent-color: var(--sage); cursor: pointer; }
fieldset:disabled { opacity: .65; }
input:disabled { cursor: wait; }
.palette-total { display: flex; justify-content: space-between; color: var(--muted); font-size: .875rem; border-top: 1px solid var(--line); padding-top: 18px; margin-top: 20px; }
.mix-button { width: 100%; margin-top: 17px; }
button:disabled { opacity: .55; cursor: not-allowed; transform: none; }
.mixer-note { color: var(--muted); font-size: .875rem; margin-top: 24px; }
.mixer-note a { text-decoration: underline; text-underline-offset: 4px; }
@media (max-width: 700px) {
  .mixer-workspace { grid-template-columns: 1fr; gap: 18px; }
  .mixing-bench, .palette-panel, .instruction-card { padding: 22px; }
  .instruction-columns { grid-template-columns: 1fr; gap: 24px; }
  .paint-swatch { height: 110px; }
  .swatch-pair { gap: 16px; }
  .scoreboard { min-width: 72px; padding-inline: 13px; }
  .bucket-stage { height: 180px; }
}
@media (prefers-reduced-motion: reduce) {
  .paint-drop { animation: none; opacity: 1; transform: translateY(70px); }
  .stir-stick, .bucket-paint, .stir-progress span { animation: none !important; }
}
</style>
