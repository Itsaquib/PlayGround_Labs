<script setup lang="ts">
useSeoMeta({ title: 'Shadow Match — Aquib Shakeel', description: 'Move a lamp and rotate objects to match their combined shadow to a target silhouette. A spatial puzzle in the Playground.' })

interface Point { x: number; y: number }
interface ShadowObject { name: string; points: Point[]; center: Point; angle: number }
const wallWidth = 480
const wallHeight = 320
const projectionScale = 1 / (1 - 0.4) // Objects are 40% of the distance from the wall to the lamp plane.
const shapes = [
  { name: 'Rectangle', points: [{ x: -40, y: -22 }, { x: 40, y: -22 }, { x: 40, y: 22 }, { x: -40, y: 22 }] },
  { name: 'Triangle', points: [{ x: 0, y: -40 }, { x: 35, y: 22 }, { x: -35, y: 22 }] },
  { name: 'Pentagon', points: [{ x: -31, y: -20 }, { x: 7, y: -35 }, { x: 35, y: -6 }, { x: 19, y: 30 }, { x: -24, y: 30 }] },
]
const puzzle = ref(1)
const objects = ref<ShadowObject[]>([])
const target = ref<Point[][]>([])
const lamp = ref<Point>({ x: 50, y: 50 })
const ready = ref(false)
const won = ref(false)
const dragging = ref(false)
let activePointer: number | null = null
const lampPad = useTemplateRef<SVGSVGElement>('lampPad')

function project(items: ShadowObject[], light: Point): Point[][] {
  return items.map(item => {
    const radians = item.angle * Math.PI / 180
    return item.points.map(point => {
      const x = item.center.x + point.x * Math.cos(radians) - point.y * Math.sin(radians)
      const y = item.center.y + point.x * Math.sin(radians) + point.y * Math.cos(radians)
      return { x: light.x / 100 * wallWidth + (x - light.x / 100 * wallWidth) * projectionScale, y: light.y / 100 * wallHeight + (y - light.y / 100 * wallHeight) * projectionScale }
    })
  })
}

// Sample the union of polygons, not their sum, so overlapping shadows count once.
// The padded scoring area also penalizes extra shadow that falls outside the visible wall.
const sampleStep = 3
const maskWidth = 240
const maskHeight = 176
const origin = { x: -120, y: -96 }
function rasterize(polygons: Point[][]): Uint8Array {
  const mask = new Uint8Array(maskWidth * maskHeight)
  for (const polygon of polygons) {
    const firstRow = Math.max(0, Math.floor((Math.min(...polygon.map(point => point.y)) - origin.y) / sampleStep))
    const lastRow = Math.min(maskHeight - 1, Math.ceil((Math.max(...polygon.map(point => point.y)) - origin.y) / sampleStep))
    for (let row = firstRow; row <= lastRow; row++) {
      const y = origin.y + (row + .5) * sampleStep
      const intersections: number[] = []
      for (let index = 0; index < polygon.length; index++) {
        const a = polygon[index]!
        const b = polygon[(index + 1) % polygon.length]!
        if ((a.y > y) !== (b.y > y)) intersections.push(a.x + (y - a.y) * (b.x - a.x) / (b.y - a.y))
      }
      intersections.sort((a, b) => a - b)
      for (let index = 0; index + 1 < intersections.length; index += 2) {
        const start = Math.max(0, Math.ceil((intersections[index]! - origin.x) / sampleStep - .5))
        const end = Math.min(maskWidth - 1, Math.floor((intersections[index + 1]! - origin.x) / sampleStep - .5))
        for (let col = start; col <= end; col++) mask[row * maskWidth + col] = 1
      }
    }
  }
  return mask
}

function overlap(a: Uint8Array, b: Uint8Array): number {
  let intersection = 0
  let union = 0
  for (let index = 0; index < a.length; index++) {
    if (a[index] && b[index]) intersection++
    if (a[index] || b[index]) union++
  }
  return union ? intersection / union : 0
}

const shadow = computed(() => project(objects.value, lamp.value))
const targetMask = computed(() => rasterize(target.value))
const match = computed(() => overlap(targetMask.value, rasterize(shadow.value)))
const percentage = computed(() => Math.floor(match.value * 100))
const lampPosition = computed(() => ({ x: 24 + lamp.value.x * 4.32, y: 24 + lamp.value.y * 1.52 }))
function pointsText(points: Point[]) { return points.map(point => `${point.x},${point.y}`).join(' ') }

function createPuzzle(number: number) {
  let seed = Math.imul(number, 0x9e3779b1) >>> 0
  function random() {
    seed += 0x6d2b79f5
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
  const targetLamp = { x: 40 + Math.floor(random() * 21), y: 40 + Math.floor(random() * 21) }
  const offsets = [{ x: 0, y: 0 }, { x: -12, y: -2 }, { x: 12, y: 4 }]
  const solvedObjects = offsets.slice(0, Math.min(3, number)).map((offset, index): ShadowObject => {
    const shape = shapes[(number - 1 + index) % shapes.length]!
    return { name: shape.name, points: shape.points, center: { x: wallWidth / 2 + offset.x, y: wallHeight / 2 + offset.y }, angle: Math.floor(random() * 72) * 5 }
  })
  // All objects contain a common point; their shadows form one connected silhouette.
  // Targets are made with the exact integer lamp positions and 5° steps offered by the controls.
  return {
    target: project(solvedObjects, targetLamp),
    objects: solvedObjects.map(item => ({ ...item, angle: (item.angle + 65 + Math.floor(random() * 25) * 5) % 360 })),
    lamp: { x: targetLamp.x < 50 ? 85 : 15, y: targetLamp.y < 50 ? 85 : 15 },
  }
}

function loadPuzzle(number: number) {
  ready.value = false
  const setup = createPuzzle(number)
  puzzle.value = number
  target.value = setup.target
  objects.value = setup.objects
  lamp.value = setup.lamp
  dragging.value = false
  activePointer = null
  won.value = false
  ready.value = true
}

function rotateObject(index: number, step: number) {
  if (!ready.value || won.value) return
  const item = objects.value[index]!
  item.angle = (item.angle + step + 360) % 360
}

function moveLamp(event: PointerEvent) {
  if (!dragging.value || activePointer !== event.pointerId || !ready.value || won.value || !lampPad.value) return
  const matrix = lampPad.value.getScreenCTM()
  if (!matrix) return
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
  lamp.value = { x: Math.round(Math.max(0, Math.min(100, (point.x - 24) / 4.32))), y: Math.round(Math.max(0, Math.min(100, (point.y - 24) / 1.52))) }
}

function startDrag(event: PointerEvent) {
  if (!ready.value || won.value || activePointer !== null || event.button !== 0) return
  event.preventDefault()
  lampPad.value?.setPointerCapture(event.pointerId)
  activePointer = event.pointerId
  dragging.value = true
  moveLamp(event)
}

function stopDrag(event: PointerEvent) {
  if (activePointer !== event.pointerId) return
  activePointer = null
  dragging.value = false
  if (lampPad.value?.hasPointerCapture(event.pointerId)) lampPad.value.releasePointerCapture(event.pointerId)
}

watch(match, value => { if (ready.value && value >= .9) won.value = true })
onMounted(() => loadPuzzle(1))
</script>

<template>
  <main id="main-content" class="playground-page shadow-match">
    <section class="container shadow-section" aria-labelledby="shadow-title">
      <NuxtLink class="back-link" to="/playground">Back to Playground</NuxtLink>
      <div class="shadow-heading"><div><p class="eyebrow accent-text">A LITTLE LIGHT. A NEW PERSPECTIVE.</p><h1 id="shadow-title">Shadow Match<span class="accent-text">.</span></h1></div><span class="puzzle-label">Puzzle {{ puzzle }} · {{ objects.length || 1 }} {{ objects.length === 1 || !objects.length ? 'object' : 'objects' }}</span></div>
      <p class="shadow-intro">Move the lamp and turn the objects until their combined shadow fits the target. Reach 90% to light it up.</p>
      <div class="shadow-workspace">
        <div class="wall-panel">
          <div class="wall-heading"><span>THE SHADOW WALL</span><strong class="match-score" aria-live="polite" aria-atomic="true">{{ percentage }}% match</strong></div>
          <progress :value="percentage" max="100" aria-label="Shadow match percentage" />
          <svg class="shadow-wall" :class="{ solved: won }" viewBox="0 0 480 320" role="img" aria-label="Wall with target silhouette and live combined shadow">
            <defs>
              <mask id="shadow-target-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="320"><rect width="480" height="320" fill="black" /><polygon v-for="(polygon, index) in target" :key="index" :points="pointsText(polygon)" fill="white" /></mask>
              <filter id="shadow-target-outline" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="expanded" /><feComposite in="expanded" in2="SourceAlpha" operator="out" result="edge" /><feFlood flood-color="#43523b" /><feComposite in2="edge" operator="in" /></filter>
            </defs>
            <rect class="wall-surface" width="480" height="320" rx="8" />
            <path class="wall-grid" d="M0 80h480M0 160h480M0 240h480M120 0v320M240 0v320M360 0v320" />
            <rect class="target-fill" width="480" height="320" mask="url(#shadow-target-mask)" />
            <g class="current-shadow"><polygon v-for="(polygon, index) in shadow" :key="index" :points="pointsText(polygon)" /></g>
            <g class="target-outline" filter="url(#shadow-target-outline)"><polygon v-for="(polygon, index) in target" :key="index" :points="pointsText(polygon)" fill="white" /></g>
          </svg>
          <div class="shadow-legend"><span><i class="target-key" />Target outline</span><span><i class="shadow-key" />Your shadow</span></div>
          <div class="shadow-status" role="status" aria-live="polite" aria-atomic="true"><template v-if="won"><h2>A perfect perspective.</h2><p>Target lit! You reached {{ percentage }}% match.</p></template><p v-else>{{ ready ? 'Fill the outline. Extra shadow and missing areas both lower your match.' : 'Setting up your light…' }}</p></div>
          <div class="shadow-actions"><button v-if="won" class="button button-light" type="button" @click="loadPuzzle(puzzle + 1)">Next Puzzle <AppIcon name="layers" :size="18" /></button><button class="button button-outline" type="button" :disabled="!ready" @click="loadPuzzle(puzzle)">Reset Puzzle</button></div>
        </div>

        <div class="control-panel">
          <fieldset :disabled="!ready || won">
            <legend>Light &amp; objects</legend>
            <p id="lamp-help" class="control-help">Drag the lamp or use the sliders to move it parallel to the wall. Rotate the objects below to shape the shadow.</p>
            <svg ref="lampPad" class="lamp-pad" :class="{ dragging }" viewBox="0 0 480 200" role="group" aria-label="Lamp position pad" aria-describedby="lamp-help" @pointerdown="startDrag" @pointermove="moveLamp" @pointerup="stopDrag" @pointercancel="stopDrag" @lostpointercapture="stopDrag">
              <path class="lamp-beam" :d="`M${lampPosition.x} ${lampPosition.y}L0 0H480Z`" />
              <path class="pad-grid" d="M24 100h432M240 24v152" />
              <g class="lamp-handle" :transform="`translate(${lampPosition.x} ${lampPosition.y})`"><circle class="lamp-halo" r="25" /><circle class="lamp-bulb" r="12" /><path d="M0-20v-5M0 20v5m-20-25h-5m45 0h5M-14-14l-4-4m32 32 4 4m-32-4-4 4m32-32 4-4" /></g>
            </svg>
            <div class="lamp-sliders"><label for="lamp-horizontal">Lamp horizontal <span>{{ lamp.x }}%</span></label><input id="lamp-horizontal" v-model.number="lamp.x" type="range" min="0" max="100" step="1"><label for="lamp-vertical">Lamp vertical <span>{{ lamp.y }}%</span></label><input id="lamp-vertical" v-model.number="lamp.y" type="range" min="0" max="100" step="1"></div>
            <div v-for="(item, index) in objects" :key="`${puzzle}-${index}`" class="object-control">
              <div class="object-heading"><svg class="object-preview" viewBox="-60 -60 120 120" aria-hidden="true"><polygon :points="pointsText(item.points)" :transform="`rotate(${item.angle})`" /></svg><label :for="`object-angle-${index}`">Object {{ index + 1 }} · {{ item.name }}<span>Rotation: {{ item.angle }}°</span></label></div>
              <input :id="`object-angle-${index}`" v-model.number="item.angle" type="range" min="0" max="355" step="5" :aria-label="`Object ${index + 1} rotation`" :aria-valuetext="`${item.angle} degrees`">
              <div class="rotation-buttons"><button class="button button-outline" type="button" :aria-label="`Rotate object ${index + 1} counterclockwise`" @click="rotateObject(index, -5)">−5°</button><button class="button button-outline" type="button" :aria-label="`Rotate object ${index + 1} clockwise`" @click="rotateObject(index, 5)">+5°</button></div>
            </div>
          </fieldset>
          <p class="control-footnote">No timer. Follow the outline, adjust a little at a time, and watch the match grow.</p>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.shadow-section { padding-block: 30px 65px; }
.shadow-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; margin-top: 28px; }
h1 { font-size: clamp(2.6rem, 5vw, 4rem); font-weight: 550; letter-spacing: -.06em; line-height: 1.2; margin-top: 8px; }
.shadow-intro { margin-top: 16px; max-width: 660px; color: var(--muted); }
.puzzle-label { font-size: .9375rem; color: var(--sage); padding: 9px 15px; border: 1px solid var(--line); border-radius: 6px; }
.shadow-workspace { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(280px, 1fr); gap: 24px; margin-top: 30px; align-items: start; }
.wall-panel, .control-panel { min-width: 0; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 26px; }
.wall-heading { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.wall-heading > span { color: var(--muted); font-size: .75rem; letter-spacing: .09em; }
.match-score { color: var(--sage); font-family: var(--heading); font-size: 1.3rem; white-space: nowrap; }
progress { display: block; width: 100%; height: 6px; margin-block: 16px 24px; border: 0; border-radius: 4px; overflow: hidden; appearance: none; background: var(--line); accent-color: var(--sage); }
progress::-webkit-progress-bar { background: var(--line); }
progress::-webkit-progress-value { background: var(--sage); }
progress::-moz-progress-bar { background: var(--sage); }
.shadow-wall { display: block; width: 100%; border-radius: 8px; }
.wall-surface { fill: #c4c8bb; }
.wall-grid { stroke: #526248; stroke-width: .5; opacity: .13; }
.target-fill { fill: #80906c; opacity: .35; transition: fill .3s, opacity .3s; }
.current-shadow { fill: #172310; opacity: .8; }
.solved .target-fill { fill: #ffcd72; opacity: 1; animation: target-light .7s ease-out; }
.solved .current-shadow { opacity: .13; }
@keyframes target-light { 50% { filter: drop-shadow(0 0 15px #ffe4a0); } }
.shadow-legend { display: flex; flex-wrap: wrap; gap: 20px; justify-content: center; margin-top: 16px; color: var(--muted); font-size: .875rem; }
.shadow-legend span { display: inline-flex; align-items: center; gap: 8px; }
.shadow-legend i { width: 13px; height: 13px; border-radius: 3px; }
.target-key { border: 2px solid var(--sage); }
.shadow-key { background: #7c896e; }
.shadow-status { text-align: center; color: var(--sage); margin-top: 23px; }
.shadow-status h2 { font-size: 1.65rem; margin-bottom: 9px; }
.shadow-status p { font-size: .9375rem; }
.shadow-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 20px; }
fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
legend { font: 550 1.4rem var(--heading); letter-spacing: -.035em; padding: 0; }
.control-help, .control-footnote { color: var(--muted); font-size: .9375rem; margin-top: 14px; }
.lamp-pad { display: block; width: 100%; margin-block: 18px; border: 1px solid #536347; border-radius: 8px; background: #111a0d; cursor: grab; touch-action: none; }
.lamp-pad.dragging { cursor: grabbing; }
.lamp-beam { fill: #f9cf78; opacity: .09; pointer-events: none; }
.pad-grid { stroke: #48553e; stroke-dasharray: 3 6; }
.lamp-halo { fill: #f9cf781c; stroke: #f9cf7855; }
.lamp-bulb { fill: #ffe2a4; stroke: #fff0c8; stroke-width: 2; }
.lamp-handle path { stroke: #e9bc6e; stroke-width: 2; stroke-linecap: round; }
.lamp-sliders label { display: flex; justify-content: space-between; gap: 12px; color: var(--ink); font-size: .875rem; }
.lamp-sliders label span { color: var(--muted); }
input[type=range] { display: block; width: 100%; height: 32px; margin: 5px 0 12px; accent-color: var(--sage); cursor: pointer; }
.object-control { border-top: 1px solid var(--line); margin-top: 20px; padding-top: 18px; }
.object-heading { display: flex; align-items: center; gap: 12px; }
.object-preview { width: 58px; height: 58px; background: #28331f; border: 1px solid #495c39; border-radius: 6px; flex-shrink: 0; }
.object-preview polygon { fill: #c5d4b1; stroke: #e5ebd7; stroke-width: 2; }
.object-heading label { font-size: .9375rem; }
.object-heading label span { display: block; color: var(--muted); font-size: .875rem; margin-top: 3px; }
.rotation-buttons { display: flex; gap: 8px; }
.rotation-buttons .button { min-height: 42px; flex: 1; padding-block: 8px; }
.control-footnote { border-top: 1px solid var(--line); padding-top: 16px; margin-top: 24px; }
button:disabled, input:disabled { cursor: default; }
fieldset:disabled { opacity: .65; }
button:disabled { transform: none; }
@media (max-width: 900px) {
  .shadow-workspace { display: block; }
  .wall-panel { position: sticky; top: 104px; z-index: 3; }
  .control-panel { margin-top: 20px; }
  .shadow-wall { height: clamp(130px, 27vh, 230px); }
  progress { margin-block: 10px 14px; }
  .shadow-legend { margin-top: 10px; }
  .shadow-status { margin-top: 12px; }
  .shadow-actions { margin-top: 12px; }
}
@media (max-width: 700px) { .wall-panel, .control-panel { padding: 18px; } .wall-panel { top: 84px; } .wall-heading { gap: 10px; } .match-score { font-size: 1.1rem; } }
@media (prefers-reduced-motion: reduce) { .target-fill { transition: none; animation: none; } }
</style>
