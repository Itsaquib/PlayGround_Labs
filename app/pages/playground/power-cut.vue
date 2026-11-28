<script setup lang="ts">
useSeoMeta({ title: 'Power Cut — Aquib Shakeel', description: 'An untimed wire puzzle. Rotate tiles, connect the battery to every bulb, and beat your best move count.' })

type TileKind = 'battery' | 'bulb' | 'wire'
interface Tile { mask: number; turns: number; kind: TileKind }
const directions = [
  { bit: 1, opposite: 4, row: -1, col: 0, name: 'north', path: 'M40 40V0' },
  { bit: 2, opposite: 8, row: 0, col: 1, name: 'east', path: 'M40 40H80' },
  { bit: 4, opposite: 1, row: 1, col: 0, name: 'south', path: 'M40 40V80' },
  { bit: 8, opposite: 2, row: 0, col: -1, name: 'west', path: 'M40 40H0' },
]
const storageKey = 'aquib-power-cut-best-v1'
const tiles = ref<Tile[]>([])
const puzzle = ref(1)
const size = ref(3)
const moves = ref(0)
const won = ref(false)
const ready = ref(false)
const records = ref<Record<string, number>>({})
const storageAvailable = ref(true)
const recordMessage = ref('')
const best = computed(() => records.value[String(puzzle.value)])

function wireMask(tile: Tile) {
  let mask = tile.mask
  for (let turn = 0; turn < tile.turns % 4; turn++) mask = ((mask << 1) & 15) | (mask >> 3)
  return mask
}

function neighbor(index: number, direction: typeof directions[number], width: number) {
  const row = Math.floor(index / width) + direction.row
  const col = index % width + direction.col
  return row < 0 || col < 0 || row >= width || col >= width ? -1 : row * width + col
}

function poweredTiles(board: Tile[], width: number) {
  const powered = new Set<number>()
  if (!board.length) return powered
  const queue = [0]
  powered.add(0)
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head]!
    const mask = wireMask(board[index]!)
    for (const direction of directions) {
      const next = neighbor(index, direction, width)
      if (next >= 0 && !powered.has(next) && (mask & direction.bit) && (wireMask(board[next]!) & direction.opposite)) {
        powered.add(next)
        queue.push(next)
      }
    }
  }
  return powered
}

const powered = computed(() => poweredTiles(tiles.value, size.value))
const bulbs = computed(() => tiles.value.flatMap((tile, index) => tile.kind === 'bulb' ? [index] : []))
const litCount = computed(() => bulbs.value.filter(index => powered.value.has(index)).length)

function createBoard(number: number, width: number): Tile[] {
  // A stable seed makes restarts/replays identical, so per-puzzle records are comparable.
  let seed = Math.imul(number, 0x9e3779b1) >>> 0
  function random() {
    seed += 0x6d2b79f5
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
  const board: Tile[] = Array.from({ length: width * width }, () => ({ mask: 0, turns: 0, kind: 'wire' }))
  const visited = new Set([0])
  const frontier = [0]
  const distance = Array<number>(board.length).fill(0)
  while (visited.size < board.length) {
    // Early boards follow a simple path; later boards grow from more points to branch.
    const position = number <= 3 ? frontier.length - 1 : Math.floor(random() * frontier.length)
    const current = frontier[position]!
    const options = directions.filter(direction => {
      const next = neighbor(current, direction, width)
      return next >= 0 && !visited.has(next)
    })
    if (!options.length) { frontier.splice(position, 1); continue }
    const direction = options[Math.floor(random() * options.length)]!
    const next = neighbor(current, direction, width)
    board[current]!.mask |= direction.bit
    board[next]!.mask |= direction.opposite
    distance[next] = distance[current]! + 1
    visited.add(next)
    frontier.push(next)
  }
  board[0]!.kind = 'battery'
  const leaves = board.flatMap((tile, index) => index > 0 && (tile.mask & (tile.mask - 1)) === 0 ? [index] : [])
  for (const index of leaves) board[index]!.kind = 'bulb'
  // Even an early path-only tree has at least two destinations to light.
  if (leaves.length < 2) {
    const extra = board.map((_, index) => index).filter(index => index > 0 && !leaves.includes(index)).sort((a, b) => distance[b]! - distance[a]!)[0]!
    board[extra]!.kind = 'bulb'
  }
  for (const tile of board) tile.turns = Math.floor(random() * 4)
  // A corner battery can always face away from its neighbors. Start with unlit bulbs.
  for (let attempt = 0; attempt < 4; attempt++) {
    const connected = poweredTiles(board, width)
    if (!board.some((tile, index) => tile.kind === 'bulb' && connected.has(index))) break
    board[0]!.turns++
  }
  return board
}

function loadPuzzle(number: number) {
  puzzle.value = number
  size.value = Math.min(6, 3 + Math.floor((number - 1) / 3))
  tiles.value = createBoard(number, size.value)
  moves.value = 0
  won.value = false
  recordMessage.value = ''
}

function rotateTile(index: number) {
  if (!ready.value || won.value) return
  tiles.value[index]!.turns++
  moves.value++
  if (litCount.value !== bulbs.value.length) return
  won.value = true
  const previous = best.value
  if (previous !== undefined && previous <= moves.value) {
    recordMessage.value = previous === moves.value ? 'You matched your best.' : `Your best is still ${previous} moves. Replay to beat it!`
    return
  }
  records.value = { ...records.value, [String(puzzle.value)]: moves.value }
  try {
    localStorage.setItem(storageKey, JSON.stringify(records.value))
    storageAvailable.value = true
    recordMessage.value = 'New best! Saved on this device.'
  } catch {
    storageAvailable.value = false
    recordMessage.value = 'New best this session. Browser storage is unavailable.'
  }
}

function tileLabel(tile: Tile, index: number) {
  const connections = directions.filter(direction => wireMask(tile) & direction.bit).map(direction => direction.name).join(', ')
  const state = tile.kind === 'bulb' ? (powered.value.has(index) ? 'lit bulb' : 'unlit bulb') : `${powered.value.has(index) ? 'powered' : 'unpowered'} ${tile.kind}`
  return `Row ${Math.floor(index / size.value) + 1}, column ${index % size.value + 1}: ${state}. Connections ${connections}. Rotate clockwise.`
}

onMounted(() => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) || '{}')
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      records.value = Object.fromEntries(Object.entries(stored).filter(([key, value]) => /^[1-9]\d*$/.test(key) && Number.isSafeInteger(value) && value > 0))
    }
  } catch { storageAvailable.value = false }
  loadPuzzle(1)
  ready.value = true
})
</script>

<template>
  <main id="main-content" class="playground-page power-cut">
    <section class="container power-section" aria-labelledby="power-title">
      <NuxtLink class="back-link" to="/playground">Back to Playground</NuxtLink>
      <div class="power-heading"><div><p class="eyebrow accent-text">A LITTLE SPARK OF LOGIC</p><h1 id="power-title">Power Cut<span class="accent-text">.</span></h1></div><span class="puzzle-number">Puzzle {{ puzzle }} · {{ size }} × {{ size }}</span></div>
      <p class="power-intro">Rotate the wires. Connect the battery. Bring every bulb back to life.</p>
      <div class="power-workspace">
        <div class="board-panel">
          <dl class="power-stats"><div><dt>Moves</dt><dd class="move-count">{{ moves }}</dd></div><div><dt>Best for this puzzle</dt><dd class="best-count">{{ best ?? '—' }}</dd></div><div><dt>Bulbs lit</dt><dd>{{ litCount }} / {{ bulbs.length }}</dd></div></dl>
          <p v-if="!ready" role="status">Building your circuit…</p>
          <div v-else class="wire-grid" :style="{ gridTemplateColumns: `repeat(${size}, 1fr)` }" role="group" aria-label="Rotatable wire tiles" aria-describedby="wire-help">
            <button v-for="(tile, index) in tiles" :key="`${puzzle}-${index}`" type="button" class="wire-tile" :class="{ powered: powered.has(index), lit: tile.kind === 'bulb' && powered.has(index), battery: tile.kind === 'battery' }" :disabled="won" :aria-label="tileLabel(tile, index)" @click="rotateTile(index)">
              <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" focusable="false">
                <g class="wire-rotation" :style="{ transform: `rotate(${tile.turns * 90}deg)` }"><path v-for="direction in directions.filter(direction => tile.mask & direction.bit)" :key="direction.bit" class="wire-path" :d="direction.path" /></g>
                <circle v-if="tile.kind === 'wire'" class="wire-center" cx="40" cy="40" r="4" />
                <g v-else-if="tile.kind === 'battery'" class="battery-icon"><rect x="31" y="27" width="18" height="28" rx="3" /><path d="M36 24h8M35 36h10m-5-5v10m-5 7h10" /></g>
                <g v-else class="bulb-icon"><path class="bulb-glass" d="M34 43c-12-12-5-22 6-22s18 10 6 22l-1 7H35z" /><path d="M35 54h10m-8 4h6m-3-8V37m-4-3 4 4 4-4" /><path v-if="powered.has(index)" class="bulb-rays" d="M40 12V8m-17 8-3-3m40 0-3 3M17 30h-4m54 0h-4" /></g>
              </svg>
            </button>
          </div>
          <div class="round-status" role="status" aria-live="polite" aria-atomic="true"><template v-if="won"><h2>Lights on!</h2><p>Puzzle {{ puzzle }} complete in {{ moves }} moves.</p><p>{{ recordMessage }}</p></template><p v-else>Connect all {{ bulbs.length || 'the' }} bulbs to complete this circuit.</p></div>
          <div class="power-actions">
            <button v-if="won" class="button button-light" type="button" @click="loadPuzzle(puzzle + 1)">Next Puzzle <AppIcon name="layers" :size="18" /></button>
            <button class="button button-outline" type="button" :disabled="!ready" @click="loadPuzzle(puzzle)">{{ won ? 'Replay This Board' : 'Restart Puzzle' }}</button>
            <button v-if="puzzle > 1" class="text-link previous-puzzle" type="button" @click="loadPuzzle(puzzle - 1)">Previous Puzzle</button>
          </div>
          <p v-if="!storageAvailable" class="storage-note" role="status">Best moves are available for this session only. This browser’s local storage is unavailable.</p>
        </div>
        <aside class="power-guide" aria-labelledby="power-guide-title"><p class="eyebrow accent-text">CLOSE THE CIRCUIT</p><h2 id="power-guide-title">Make the connection.</h2><p id="wire-help">Click or tap a tile to rotate it 90° clockwise. With a tile focused, press Enter or Space. Each rotation is one move.</p><ul><li>Wire ends must meet on both sides of an edge to carry power.</li><li>The battery and bulbs rotate too. Follow the glow to see what is connected.</li><li>Light every bulb to unlock the next puzzle. Later circuits add more space and branches.</li></ul><p class="power-footnote">No timer. Take your time.<br>Restart to replay the same board, and try to beat your best.</p></aside>
      </div>
    </section>
  </main>
</template>

<style scoped>
.power-section { padding-block: 30px 65px; }
.power-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; margin-top: 28px; }
h1 { font-size: clamp(2.6rem, 5vw, 4rem); font-weight: 550; letter-spacing: -.06em; line-height: 1.2; margin-top: 8px; }
.puzzle-number { color: var(--sage); font-size: .9375rem; border: 1px solid var(--line); padding: 9px 15px; border-radius: 6px; }
.power-intro { margin-top: 16px; color: var(--muted); }
.power-workspace { display: grid; grid-template-columns: minmax(0, 1fr) 270px; gap: 28px; margin-top: 30px; align-items: start; }
.board-panel, .power-guide { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 26px; }
.power-stats { display: flex; justify-content: space-between; gap: 16px; margin: 0 auto 24px; max-width: 520px; }
.power-stats dt { font-size: .875rem; color: var(--muted); }
.power-stats dd { font-family: var(--heading); font-size: 1.6rem; margin: 3px 0 0; color: var(--sage); }
.wire-grid { display: grid; gap: 5px; width: 100%; max-width: 520px; margin-inline: auto; }
.wire-tile { aspect-ratio: 1; min-width: 0; padding: 0; border: 1px solid #414d37; border-radius: 9px; background: #10180f; color: #87967b; touch-action: manipulation; transition: border-color .18s, background .18s; }
.wire-tile:hover:not(:disabled) { background: #263021; border-color: #c6d7af; }
.wire-tile:focus-visible { outline-offset: 1px; z-index: 1; }
.wire-tile svg { width: 100%; height: 100%; overflow: hidden; border-radius: inherit; }
.wire-path { stroke: currentColor; stroke-width: 7; stroke-linecap: round; transition: stroke .18s; }
.wire-center { fill: currentColor; }
.wire-rotation { transform-origin: 50% 50%; transition: transform .18s ease-out; }
.wire-tile.powered { color: #f9cf78; border-color: #7b7547; background: #25291a; }
.powered .wire-path { filter: drop-shadow(0 0 3px #f9cf7870); }
.battery-icon rect { fill: #263b22; stroke: var(--sage); stroke-width: 2; }
.battery-icon path { stroke: var(--sage); stroke-width: 2; stroke-linecap: round; }
.battery { border-color: #9bb982; }
.bulb-icon path { stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.bulb-glass { fill: #10180f; transition: fill .18s; }
.lit .bulb-glass { fill: #f9cf78; stroke: #ffedb6; animation: bulb-on .35s ease-out; }
.lit .bulb-icon path:not(.bulb-glass):not(.bulb-rays) { stroke: #524328; }
.lit { box-shadow: inset 0 0 23px #f9cf7820; }
@keyframes bulb-on { 50% { filter: drop-shadow(0 0 9px #ffdc8b); } }
.round-status { text-align: center; color: var(--sage); margin-top: 23px; }
.round-status h2 { font-size: 1.7rem; margin-bottom: 8px; }
.round-status p { font-size: .9375rem; }
.round-status p + p { font-size: .875rem; margin-top: 5px; }
.power-actions { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 20px; }
.previous-puzzle { background: transparent; }
button:disabled { cursor: default; }
.power-guide h2 { font-size: 1.65rem; margin-top: 12px; }
.power-guide p:not(.eyebrow), .power-guide li { color: var(--muted); font-size: .9375rem; }
.power-guide p:not(.eyebrow) { margin-top: 18px; }
.power-guide ul { margin-block: 20px; }
.power-guide li + li { margin-top: 12px; }
.power-guide li::marker { color: var(--accent); }
.power-footnote { border-top: 1px solid var(--line); padding-top: 18px; }
.storage-note { color: var(--muted); font-size: .875rem; text-align: center; margin-top: 16px; }
@media (max-width: 900px) { .power-workspace { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 700px) {
  .board-panel, .power-guide { padding: 16px; }
  .power-stats { gap: 10px; }
  .power-stats dt { font-size: .8125rem; }
  .power-stats dd { font-size: 1.35rem; }
  .wire-grid { gap: 3px; }
  .wire-tile { border-radius: 5px; }
}
@media (prefers-reduced-motion: reduce) { .wire-rotation, .wire-path, .wire-tile, .bulb-glass { transition: none; animation: none; } }
</style>
