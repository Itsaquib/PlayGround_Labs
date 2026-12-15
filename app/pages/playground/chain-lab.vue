<script setup lang="ts">
import { boards, reactionWaves } from '~/games/chainLab'

useSeoMeta({
  title: 'Chain Lab — Aquib Shakeel',
  description: 'Choose three starters and follow the arrows. Reach as many tiles as possible across five chain reaction puzzles.',
})

const route = useRoute()
const router = useRouter()
const boardIndex = ref(0)
const board = computed(() => boards[boardIndex.value]!)
const total = computed(() => board.value.tiles.length)
const starters = ref<number[]>([])
const reached = ref(new Set<number>())
const wave = ref<number[]>([])
const phase = ref<'select' | 'running' | 'done'>('select')
const bests = ref<Record<number, number>>({})
const best = computed(() => bests.value[boardIndex.value])
const target = ref<number>()
const storageAvailable = ref(true)
const copied = ref(false)
const manualLink = ref('')
const waveMs = 320
let timer: ReturnType<typeof setTimeout> | undefined

function storageKey(index: number) {
  return 'aquib-chain-lab-best-v1-' + (index + 1)
}

function reset() {
  clearTimeout(timer)
  phase.value = 'select'
  wave.value = []
  starters.value = []
  reached.value = new Set()
  copied.value = false
  manualLink.value = ''
}

function readLink() {
  reset()
  const index = boards.findIndex((_, i) => route.query.board === String(i + 1))
  boardIndex.value = Math.max(0, index)
  const score = Number(route.query.score)
  target.value = index >= 0 && Number.isInteger(score) && score >= 3 && score <= total.value ? score : undefined
}

onMounted(() => {
  try {
    boards.forEach((item, index) => {
      const score = Number(localStorage.getItem(storageKey(index)))
      if (Number.isInteger(score) && score >= 3 && score <= item.tiles.length) bests.value[index] = score
    })
  } catch { storageAvailable.value = false }
  // Read query parameters after hydration, including on prerendered Pages routes.
  readLink()
})
watch(() => route.query, readLink)
onBeforeUnmount(() => clearTimeout(timer))

function toggle(index: number) {
  if (phase.value !== 'select') return
  const position = starters.value.indexOf(index)
  if (position >= 0) starters.value.splice(position, 1)
  else if (starters.value.length < 3) starters.value.push(index)
}

function finish() {
  phase.value = 'done'
  wave.value = []
  const score = reached.value.size
  if (score <= (best.value ?? 0)) return
  bests.value[boardIndex.value] = score
  try {
    localStorage.setItem(storageKey(boardIndex.value), String(score))
  } catch { storageAvailable.value = false }
}

function run() {
  if (starters.value.length !== 3 || phase.value !== 'select') return
  phase.value = 'running'
  const waves = reactionWaves(board.value, starters.value)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function advance() {
    const current = waves.shift()
    if (!current) return finish()
    wave.value = current
    for (const index of current) reached.value.add(index)
    timer = setTimeout(advance, reduced ? 80 : waveMs)
  }
  advance()
}

async function copyScore() {
  const link = new URL(window.location.href)
  link.search = new URLSearchParams({ board: String(boardIndex.value + 1), score: String(reached.value.size) }).toString()
  const result = reached.value
  try {
    await navigator.clipboard.writeText(link.href)
    if (result === reached.value) copied.value = true
  } catch {
    if (result === reached.value) manualLink.value = link.href
  }
}

function label(index: number) {
  const { size, tiles } = board.value
  const arrows = tiles[index]!.map(arrow => arrow.name).join(', ')
  const state = reached.value.has(index) ? 'reached' : phase.value === 'done' ? 'missed' : ''
  return [`Row ${Math.floor(index / size) + 1}, column ${index % size + 1}`, arrows, state].filter(Boolean).join('. ')
}
</script>

<template>
  <main id="main-content" class="playground-page">
    <section class="lab container" aria-labelledby="chain-title">
      <div class="intro">
        <NuxtLink class="back-link" to="/playground">
          <svg width="17" height="16" viewBox="0 0 17 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M16 8H2m6-6L2 8l6 6" /></svg>
          Back to Playground
        </NuxtLink>
        <h1 id="chain-title">Chain Lab<span class="accent-text">.</span></h1>
        <p>Pick three tiles and press <strong>Run</strong>. Each tile fires once along its arrows and scores one point.</p>
        <div class="board-title">
          <h2><span class="eyebrow">BOARD 0{{ boardIndex + 1 }}</span>{{ board.name }}</h2>
          <span v-if="target">Target {{ target }}/{{ total }}</span>
          <span v-else>{{ board.size }} × {{ board.size }}</span>
        </div>
        <div class="boards" role="group" aria-label="Choose a board">
          <button v-for="(item, i) in boards" :key="item.name" :aria-label="`Board ${i + 1}, ${item.name}`"
            :aria-pressed="boardIndex === i" @click="i !== boardIndex && router.replace({ query: { board: i + 1 } })">
            0{{ i + 1 }}
          </button>
        </div>
      </div>

      <div class="field">
        <div class="frame">
          <div class="tiles" role="group" :aria-label="board.name" :style="{ '--size': board.size, '--duration': waveMs + 'ms' }">
            <button v-for="(tile, i) in board.tiles" :key="i" class="chain-tile"
              :class="{ starter: starters.includes(i), reached: reached.has(i), missed: phase === 'done' && !reached.has(i), firing: wave.includes(i) }"
              :aria-label="label(i)" :aria-pressed="starters.includes(i)"
              :aria-disabled="phase !== 'select' || (starters.length === 3 && !starters.includes(i))" @click="toggle(i)">
              <svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <g v-for="arrow in tile" :key="arrow.name" :transform="`rotate(${arrow.angle} 30 30)`">
                  <path :d="tile.length === 1 ? 'M30 43V15m-12 12 12-12 12 12' : 'M30 30V7m-8 8 8-8 8 8'" />
                </g>
                <circle v-if="tile.length > 1" cx="30" cy="30" r="3" fill="currentColor" />
              </svg>
              <span v-if="starters.includes(i)" class="marker" aria-hidden="true">{{ starters.indexOf(i) + 1 }}</span>
              <template v-if="wave.includes(i)">
                <span v-for="arrow in tile" :key="arrow.name" class="pulse" :style="{ rotate: arrow.angle + 'deg' }" aria-hidden="true" />
              </template>
            </button>
          </div>
        </div>
        <div class="legend" aria-hidden="true">
          <span>Starter</span><span>Reached</span><span>Missed</span>
        </div>
      </div>

      <div class="controls">
        <div class="stats" role="status">
          <div><span>Starters</span><b>{{ starters.length }} <small>/ 3</small></b></div>
          <div><span>Score</span><b>{{ reached.size }} <small>/ {{ total }}</small></b></div>
          <div><span>Personal best</span><b>{{ best ?? '—' }}</b></div>
        </div>
        <p v-if="phase === 'done'" class="result" role="status">
          {{ reached.size }} reached · {{ total - reached.size }} missed
          <strong v-if="reached.size === total">Perfect!</strong>
        </p>
        <div class="actions">
          <button v-if="phase !== 'done'" class="button primary" :disabled="starters.length !== 3 || phase === 'running'" @click="run">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1 15 8 3 15Z" /></svg>
            {{ phase === 'running' ? 'Running…' : 'Run' }}
          </button>
          <button class="button" :class="phase === 'done' ? 'primary' : 'button-outline'" :disabled="!starters.length" @click="reset">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" /></svg>
            {{ phase === 'done' ? 'Retry' : 'Reset' }}
          </button>
          <button v-if="phase === 'done'" class="button button-outline" @click="copyScore">
            <AppIcon :name="copied ? 'check' : 'copy'" :size="17" />{{ copied ? 'Copied!' : 'Copy score link' }}
          </button>
        </div>
        <input v-if="manualLink" readonly :value="manualLink" aria-label="Copy this score link manually" @focus="($event.target as HTMLInputElement).select()">
        <p v-if="!storageAvailable">Bests are only available this session.</p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.lab {
  --mint: #b9e8b2;
  display: grid;
  grid-template-columns: minmax(320px, 400px) minmax(0, 570px);
  grid-template-rows: auto auto;
  justify-content: center;
  align-content: center;
  column-gap: clamp(40px, 7vw, 108px);
  min-height: calc(100svh - 89px);
  padding-block: 48px 72px;
}
.intro { align-self: end; }
.back-link { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; }
h1 { margin: 18px 0 16px; font-size: clamp(3.6rem, 5.8vw, 5rem); font-weight: 600; letter-spacing: -.075em; line-height: 1.1; }
.intro p { color: #bac3b4; font-size: 1.0625rem; }
strong { color: var(--ink); }
.board-title, h2, .boards, .actions, .stats, .legend, .legend span { display: flex; align-items: center; }
.board-title { margin: 34px 0 14px; justify-content: space-between; color: var(--muted); font-size: .875rem; }
h2 { gap: 14px; color: var(--ink); font-size: 1.0625rem; font-weight: 600; }
.eyebrow { font-family: var(--body); color: var(--accent); border-right: 1px solid #45503f; padding-right: 14px; }
.boards, .actions { gap: 10px; }
.boards button {
  color: #c4cdbd; height: 46px; flex: 1; border-radius: 8px; border: 1px solid #3b4337;
  background: var(--surface); font-size: .9375rem; font-weight: 600;
}
.boards button:hover { border-color: var(--sage); }
.boards button[aria-pressed=true] { color: var(--accent); border-color: var(--accent); background: #35271f; }
.stats { margin: 28px 0; padding-block: 20px; border-block: 1px solid var(--line); justify-content: space-between; }
.stats span { color: var(--muted); font-size: .875rem; }
.stats b { display: block; margin-top: 4px; font: 600 1.875rem/1.2 var(--heading); font-variant-numeric: tabular-nums; }
.stats small { color: var(--muted); font: 500 1rem var(--body); }
.stats div:first-child b { color: var(--accent); }
.stats div:nth-child(2) b { color: var(--mint); }
.result { color: var(--mint); margin: -10px 0 18px; }
.result strong { margin-left: 8px; }
.actions button { flex: 1; gap: 9px; padding-inline: 10px; border-radius: 8px; }
.actions button:disabled { transform: none; cursor: default; opacity: .65; }
.actions .primary { flex: 1.3; background: var(--accent); color: #211811; }
.primary:enabled:hover { background: #ffb291; }
input { width: 100%; margin-top: 12px; padding: 8px; }

.field { grid-area: 1 / 2 / 3; align-self: center; }
.frame {
  padding: 5%; border: 1px solid #414c3a; border-radius: 24px;
  background: radial-gradient(#45553c80 1px, transparent 1px) center / 12px 12px, #191f17;
  box-shadow: inset 0 1px 0 #ffffff09, 0 18px 45px #0003;
}
.tiles {
  --gap: clamp(6px, .75vw, 11px);
  display: grid; grid-template-columns: repeat(var(--size), 1fr); gap: var(--gap);
}
.chain-tile {
  display: grid; place-items: center; position: relative; padding: 0; aspect-ratio: 1;
  border-radius: 17%; color: #d5e3c8; background: linear-gradient(150deg, #313c2d, #242e21);
  box-shadow: inset 0 0 0 1px #495540, inset 0 2px 0 #ffffff12, 0 3px 0 #0d110c;
  transition: background-color .18s, color .18s, transform .18s;
}
.chain-tile svg { width: 66%; }
.chain-tile[aria-disabled=true] { cursor: default; }
.chain-tile:focus-visible { outline-offset: 2px; }
@media (hover: hover) {
  .chain-tile[aria-disabled=false]:not(.starter):hover { transform: translateY(-2px); background: #404b38; color: white; }
}
.reached { background: var(--mint); color: #1c351d; box-shadow: 0 3px #66875b; }
.starter { background: var(--accent); color: #382016; box-shadow: 0 3px #ae5838; }
.marker { position: absolute; top: 4%; left: 11%; font-size: clamp(.625rem, 1vw, .875rem); font-weight: 800; }
.missed { background: #181d16; color: #8b9784; box-shadow: none; outline: 1px dashed #627059; outline-offset: -1px; }
.legend { justify-content: center; gap: 26px; margin-top: 20px; color: #b7c0af; font-size: .8125rem; }
.legend span { gap: 8px; }
.legend span::before { content: ''; width: 11px; height: 11px; border-radius: 3px; background: var(--accent); }
.legend span:nth-child(2)::before { background: var(--mint); }
.legend span:last-child::before { background: none; border: 1px dashed #8b9784; }
@media (prefers-reduced-motion: no-preference) {
  .firing { z-index: 1; animation: flash var(--duration) ease-out; }
  .pulse { position: absolute; inset: 0; pointer-events: none; }
  .pulse::after {
    content: ''; position: absolute; width: 10%; height: 22%; border-radius: 100px; background: #faffda;
    top: 39%; left: 45%; box-shadow: 0 0 10px 3px #cef998; animation: travel var(--duration) ease-in both;
  }
  @keyframes travel { to { top: calc(-61% - var(--gap)); } }
  @keyframes flash { from { box-shadow: 0 0 26px #d8ffc1; filter: brightness(1.4); } }
}
@media (max-width: 850px) {
  .lab { display: flex; flex-direction: column; width: min(500px, calc(100% - 36px)); padding-block: 6px 46px; min-height: 0; }
  .intro { width: 100%; }
  .field { display: contents; }
  h1 { margin: 2px 0 8px; font-size: 2.8rem; }
  .intro p { font-size: .9375rem; line-height: 1.45; }
  .board-title { margin: 12px 0 8px; }
  .boards { gap: 7px; margin-bottom: 12px; }
  .boards button { height: 40px; }
  .frame { padding: 3.5%; border-radius: 16px; }
  .legend { order: 1; margin-top: 14px; gap: 18px; }
  .stats { margin: 10px 0 12px; padding-block: 8px; }
  .stats b { font-size: 1.4rem; margin-top: 0; }
  .result { margin: 0 0 12px; }
  .actions .primary { flex: 1; }
  .actions button { padding-inline: 4px; }
}
</style>
