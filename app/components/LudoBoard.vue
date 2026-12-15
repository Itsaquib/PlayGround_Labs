<script setup lang="ts">
import { HOME, TRACK_END, YARD, isSafe, sides, trackIndex, type LudoGame } from '~/games/ludo'

const props = defineProps<{
  game: LudoGame
  moving: { index: number, step: number } | null
}>()
defineEmits<{ move: [index: number] }>()

// One quarter of the clockwise route, in 40-unit tiles. Rotate both the
// artwork and the token coordinates around the same 600 × 600 board.
const quarter = [
  [1, 6], [2, 6], [3, 6], [4, 6], [5, 6],
  [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0],
] as const

function rotate(x: number, y: number, turns: number) {
  for (let i = 0; i < turns; i++) [x, y] = [600 - y, x]
  return { x, y }
}

function position(side: number, token: number, step: number) {
  if (step === YARD) return rotate(78 + token % 2 * 84, 78 + Math.floor(token / 2) * 84, side)
  if (step > TRACK_END) return rotate((step - TRACK_END) * 40 + 20, 300, side)
  const square = trackIndex(side, step)
  const [x, y] = quarter[square % 13]!
  return rotate(x * 40 + 20, y * 40 + 20, Math.floor(square / 13))
}

const pieces = computed(() => {
  const tokens = props.game.players.flatMap((player, turn) => player.tokens.map((progress, index) => {
    const active = turn === props.game.turn
    const travelling = active && props.moving?.index === index
    const step = travelling ? props.moving!.step : progress
    return {
      ...position(player.side, index, step),
      index, step, name: player.name, travelling,
      legal: active && !props.moving && props.game.moves.includes(index),
    }
  })).filter(token => token.step !== HOME || token.travelling)

  // Fan out shared squares. The numbered move controls remain full-sized.
  return tokens.map(token => {
    const stack = tokens.filter(other => other.x === token.x && other.y === token.y)
    const columns = Math.ceil(Math.sqrt(stack.length))
    const rows = Math.ceil(stack.length / columns)
    const slot = stack.indexOf(token)
    const size = token.step === YARD ? 60 : columns === 1 ? 38 : 46 / columns
    const x = token.x + (slot % columns - (columns - 1) / 2) * size * .8
    const y = token.y + (Math.floor(slot / columns) - (rows - 1) / 2) * size * .8
    return { ...token, style: { left: x / 6 + '%', top: y / 6 + '%', width: size / 6 + '%' } }
  })
})
</script>

<template>
  <div class="board" role="group" aria-label="Ludo board">
    <div class="surface">
      <svg viewBox="0 0 600 600" aria-hidden="true">
        <defs>
          <pattern id="ludo-stripes" patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(45)">
            <rect width="5" height="12" fill="white" opacity=".09" />
          </pattern>
          <linearGradient id="ludo-yard-light" x2="0" y2="1">
            <stop stop-color="white" stop-opacity=".18" />
            <stop offset="1" stop-color="#311a09" stop-opacity=".08" />
          </linearGradient>
          <linearGradient id="ludo-pawn-base">
            <stop stop-color="#000" stop-opacity=".22" />
            <stop offset=".29" stop-color="white" stop-opacity=".33" />
            <stop offset=".5" stop-color="white" stop-opacity="0" />
            <stop offset=".9" stop-color="#000" stop-opacity=".23" />
            <stop offset="1" stop-color="#000" stop-opacity=".1" />
          </linearGradient>
          <radialGradient id="ludo-pawn-gloss" cx=".34" cy=".26" r=".75">
            <stop stop-color="white" stop-opacity=".55" />
            <stop offset=".48" stop-color="white" stop-opacity="0" />
            <stop offset=".88" stop-color="#000" stop-opacity=".22" />
            <stop offset="1" stop-color="#000" stop-opacity=".12" />
          </radialGradient>
          <g id="ludo-pawn" fill="currentColor">
            <ellipse cx="20" cy="35" rx="15" ry="4" fill="#271804" opacity=".22" />
            <path d="M5 31a15 6 0 0 0 30 0v-3H5Z" />
            <path d="M5 31a15 6 0 0 0 30 0v-3H5Z" fill="black" opacity=".38" />
            <path id="ludo-body" d="M15 16C15 23 5 23 5 29a15 5.5 0 0 0 30 0c0-6-10-6-10-13Z" />
            <use href="#ludo-body" fill="url(#ludo-pawn-base)" />
            <ellipse cx="20" cy="18" rx="7" ry="3.6" fill="black" opacity=".25" />
            <circle cx="20" cy="11.5" r="10.5" />
            <circle cx="20" cy="11.5" r="10.5" fill="url(#ludo-pawn-gloss)" />
            <ellipse cx="16.5" cy="7" rx="3" ry="1.6" transform="rotate(-37 16.5 7)" fill="white" opacity=".78" />
          </g>
        </defs>
        <rect width="600" height="600" rx="14" fill="#d4cebc" />
        <g v-for="(name, side) in sides" :key="name" :class="name" :transform="`rotate(${side * 90} 300 300)`">
          <rect x="1" y="1" width="238" height="238" rx="13" fill="var(--tile)" />
          <rect x="1" y="1" width="238" height="238" rx="13" fill="url(#ludo-stripes)" />
          <rect x="1" y="1" width="238" height="238" rx="13" fill="url(#ludo-yard-light)" />
          <rect x="31" y="33" width="178" height="178" rx="28" fill="#322609" opacity=".2" />
          <rect x="32" y="32" width="176" height="176" rx="27" fill="#fffdf3" />
          <g v-for="n in 4" :key="n" :transform="`translate(${78 + (n - 1) % 2 * 84} ${n > 2 ? 162 : 78})`">
            <circle r="34" fill="var(--tile)" opacity=".6" />
            <circle r="32" cy="1" fill="#fffdf3" />
            <circle r="32" cy="1" fill="var(--tile)" opacity=".23" />
          </g>
          <g v-for="([x, y], i) in quarter" :key="i" :transform="`translate(${x * 40} ${y * 40})`">
            <rect x="1" y="1" width="38" height="38" rx="4" :fill="i === 0 ? 'var(--tile)' : '#fffdf4'" />
            <path v-if="i === 0" d="M10 20h20m-8-8 8 8-8 8" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            <path v-else-if="isSafe(i)" d="M20 8l3.7 7.7 8.5 1.1-6.2 6 1.6 8.4-7.6-4-7.6 4 1.6-8.4-6.2-6 8.5-1.1Z" fill="#888674" />
          </g>
          <rect v-for="n in 5" :key="n" :x="n * 40 + 1" y="281" width="38" height="38" rx="4" fill="var(--tile)" />
          <path d="M240 240v120l60-60Z" fill="var(--tile)" stroke="#fffdf4" stroke-width="2" />
        </g>
        <circle cx="300" cy="302" r="26" fill="black" opacity=".16" />
        <circle cx="300" cy="300" r="26" fill="#fffdf4" />
        <path d="M285 298l15-13 15 13h-4v14h-8v-9h-6v9h-8v-14Z" fill="#403f35" />
      </svg>
      <button
        v-for="piece in pieces" :key="piece.name + piece.index"
        class="piece" :class="[piece.name, { legal: piece.legal, travelling: piece.travelling }]"
        :style="piece.style" :disabled="!piece.legal"
        :aria-label="`${piece.name} token ${piece.index + 1}, ${piece.step === YARD ? 'in yard' : HOME - piece.step + ' steps from home'}`"
        @click="$emit('move', piece.index)"
      >
        <svg viewBox="0 0 40 40" aria-hidden="true"><use href="#ludo-pawn" /></svg>
        <span v-if="piece.legal">{{ piece.index + 1 }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.board {
  container-type: inline-size;
  width: 100%;
  padding: 1.65%;
  background: #f3eddb;
  border-radius: 4%;
  box-shadow: inset 0 2px 1px #fffefa, 0 5px #b6ad90, 0 9px #6e6854, 0 22px 44px #0005;
  user-select: none;
}
.surface { position: relative; }
.surface > svg { width: 100%; }
.piece {
  position: absolute;
  padding: 0;
  background: transparent;
  transform: translate(-50%, -50%);
  aspect-ratio: 1;
  color: var(--piece);
  transition: left 95ms linear, top 95ms linear, width 95ms;
  touch-action: manipulation;
  container-type: inline-size;
}
.piece:disabled { cursor: default; pointer-events: none; }
.piece svg { width: 100%; filter: drop-shadow(0 0.25cqw 0.25cqw #33150048); }
.travelling { z-index: 4; }
.legal { z-index: 2; }
.legal::before {
  content: '';
  position: absolute;
  inset: -6%;
  border-radius: 50%;
  background: #fffde3;
  box-shadow: 0 0 0 2px #272615, 0 0 0 4px #fff8ae, 0 0 14px 5px #ffca38;
  animation: pulse 1s ease-in-out infinite alternate;
}
.legal:hover, .legal:focus-visible { z-index: 3; }
.legal:hover svg, .legal:focus-visible svg { transform: translateY(-12%); }
.legal span {
  position: absolute;
  top: -15%;
  right: -15%;
  min-width: 1.5em;
  border-radius: 50%;
  background: #24241c;
  color: white;
  font-size: clamp(9px, 40cqw, 15px);
  font-weight: 700;
  line-height: 1.5;
}
@keyframes pulse { to { transform: scale(.9); } }
</style>
