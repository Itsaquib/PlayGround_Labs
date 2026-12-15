<script setup lang="ts">
import { HOME, YARD, createLudo, destination, moveToken, rollDie } from '~/games/ludo'
import { useLudoSounds } from '~/games/ludoSounds'

useSeoMeta({
  title: 'Ludo — Aquib Shakeel',
  description: 'Play a local game of Ludo with 2–4 players. Roll the die, dodge captures and race all four tokens home.',
})

const { soundOn, toggleSound, playSound } = useLudoSounds()
const game = ref(createLudo(4))
const current = computed(() => game.value.players[game.value.turn]!)
const rolling = ref(false)
const moving = ref<{ index: number, step: number } | null>(null)
const choosing = computed(() => game.value.moves.length > 0 && !moving.value)
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const rules = ref(false)
const playerCount = ref(4)
const turnPanel = useTemplateRef<HTMLDivElement>('turnPanel')

function focusAction() {
  nextTick(() => turnPanel.value?.querySelector('button')?.focus({ preventScroll: true }))
}

const pips = [[5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]]
let timer: ReturnType<typeof setTimeout>
onBeforeUnmount(() => clearTimeout(timer))

function openDialog(showRules: boolean, count = game.value.players.length) {
  rules.value = showRules
  playerCount.value = count
  nextTick(() => dialog.value?.showModal())
}

function start(count: number) {
  clearTimeout(timer)
  rolling.value = false
  moving.value = null
  game.value = createLudo(count)
  dialog.value?.close()
}

function changeCount(count: number) {
  if (count === game.value.players.length) return
  if (game.value.die || rolling.value) openDialog(false, count)
  else start(count)
}

function roll() {
  if (rolling.value || game.value.moves.length || game.value.won) return
  rolling.value = true
  playSound('roll')
  const die = Math.floor(Math.random() * 6) + 1
  timer = setTimeout(() => {
    rollDie(game.value, die)
    rolling.value = false
    focusAction()
  }, 350)
}

function move(index: number) {
  if (!choosing.value || !game.value.moves.includes(index)) return
  const from = current.value.tokens[index]!
  const end = destination(from, game.value.die!)
  function advance(step: number) {
    moving.value = { index, step }
    playSound('step')
    timer = setTimeout(() => {
      if (step < end) return advance(step + 1)
      moveToken(game.value, index)
      moving.value = null
      focusAction()
    }, 105)
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) advance(end)
  else advance(from + 1)
}

function moveLabel(index: number) {
  const progress = current.value.tokens[index]!
  if (progress === YARD) return 'Enter'
  if (progress + game.value.die! === HOME) return 'Home'
  return '+' + game.value.die
}
</script>

<template>
  <main id="main-content" class="playground-page ludo">
    <section class="container game" aria-labelledby="ludo-title">
      <div class="toolbar">
        <NuxtLink class="back-link" to="/playground">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7" /></svg>
          Back to Playground
        </NuxtLink>
        <button class="sound" aria-label="Game sound" :aria-pressed="soundOn" @click="toggleSound">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9h4l5-4v14l-5-4H3Z" />
            <path v-if="soundOn" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
            <path v-else d="m16 9 6 6m0-6-6 6" />
          </svg>
          Sound {{ soundOn ? 'on' : 'off' }}
        </button>
      </div>

      <div class="heading">
        <h1 id="ludo-title">Ludo<span class="accent-text">.</span></h1>
        <span class="local">
          <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="9" cy="8" r="3.5" /><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 5a3.5 3.5 0 0 1 0 6m2 3q4 1 4 6" />
          </svg>
          Local multiplayer
        </span>
        <button class="help" @click="openDialog(true)">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" /><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3h.01" />
          </svg>
          How to play
        </button>
        <button class="button button-outline new-game" @click="openDialog(false)">
          <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 2 8" />
          </svg>
          New game
        </button>
      </div>

      <div class="table">
        <LudoBoard :game="game" :moving="moving" @move="move" />
        <div class="controls">
          <div ref="turnPanel" class="turn panel" :class="current.name">
            <div class="status">
              <div role="status" aria-atomic="true">
                <p class="eyebrow"><span class="dot" />{{ game.won ? 'GAME OVER' : 'CURRENT TURN' }}</p>
                <h2>{{ current.name }}{{ game.won ? ' wins!' : '’s turn' }}</h2>
                <p class="message">{{ rolling ? 'Rolling…' : moving ? 'Moving…' : game.message }}</p>
              </div>
              <div class="die" :class="{ rolling }" :aria-hidden="!game.die" role="img" :aria-label="`Last roll: ${game.die}`">
                <i v-for="n in pips[(game.die ?? 5) - 1]" :key="n" :style="{ gridArea: Math.ceil(n / 3) + ' / ' + ((n - 1) % 3 + 1) }" />
              </div>
            </div>
            <div v-if="choosing" class="choices" role="group" aria-label="Legal moves">
              <button
                v-for="i in game.moves" :key="i" :aria-label="current.tokens[i] === YARD ? `Enter token ${i + 1}` : `Move token ${i + 1} by ${game.die}`"
                @click="move(i)"
              ><b>{{ i + 1 }}</b>{{ moveLabel(i) }}</button>
            </div>
            <button v-else-if="game.won" class="primary" @click="start(game.players.length)">Play Again</button>
            <button v-else class="primary" :disabled="rolling || !!moving" @click="roll">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="4" />
                <path d="M7.5 7.5h.01M12 12h.01m4.5 4.5h.01" stroke-width="3" />
              </svg>
              Roll dice
            </button>
          </div>

          <div class="panel players">
            <div class="players-heading">
              <h2>Players</h2>
              <div class="count" role="group" aria-label="Number of players">
                <button v-for="n in [2, 3, 4]" :key="n" :aria-label="`${n} players`" :aria-pressed="game.players.length === n" @click="changeCount(n)">{{ n }}</button>
              </div>
            </div>
            <div
              v-for="(player, i) in game.players" :key="player.name"
              class="row" :class="[player.name, { active: i === game.turn }]"
            >
              <svg width="29" height="29" viewBox="0 0 40 40" aria-hidden="true"><use href="#ludo-pawn" /></svg>
              <strong>{{ player.name }}</strong>
              <div class="progress" aria-hidden="true">
                <i v-for="(token, j) in player.tokens" :key="j" :class="{ home: token === HOME }" />
              </div>
              <span>{{ player.tokens.filter(t => t === HOME).length }} / 4<span class="sr-only"> home</span></span>
            </div>
          </div>
          <div class="legend">
            <span><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z" /></svg>Safe square</span>
            <span><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>Start</span>
            <span><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11 12 2l10 9m-3-2v12h-5v-7h-4v7H5V9" /></svg>Home</span>
          </div>
        </div>
      </div>
    </section>

    <dialog ref="dialog" class="panel" aria-labelledby="dialog-title">
      <button class="icon-button close" aria-label="Close" @click="dialog?.close()"><AppIcon name="close" /></button>
      <h2 id="dialog-title">{{ rules ? 'How to play' : 'New game' }}</h2>
      <template v-if="rules">
        <p>Take turns on one device. Be the first to get all four tokens home.</p>
        <ol>
          <li>Roll a 6 to place a token on your start arrow or move one six spaces. Every 6 gives you another roll.</li>
          <li>Tap a highlighted token or its number to move clockwise. With no legal move, your turn passes unless you rolled a 6.</li>
          <li>Land on rivals to send them back to their yards. Stars and start arrows protect everyone.</li>
          <li>Follow your color into the center. You need an exact roll to reach home.</li>
        </ol>
      </template>
      <template v-else>
        <p>{{ game.die || rolling ? 'Starting over will end this game.' : 'Play together on this device.' }}</p>
        <div class="players-heading">
          Players
          <div class="count" role="group" aria-label="New player count">
            <button v-for="n in [2, 3, 4]" :key="n" :aria-pressed="playerCount === n" @click="playerCount = n">{{ n }}</button>
          </div>
        </div>
        <button class="primary" @click="start(playerCount)">Start game</button>
      </template>
    </dialog>
  </main>
</template>

<style scoped>
.ludo { background: radial-gradient(ellipse at 42% 50%, #29322080, transparent 70%); }
.game { max-width: 1030px; padding-block: 24px 76px; }
.toolbar, .sound, .back-link, .heading, .local, .help, .legend, .legend span, .row, .players-heading, .status, .eyebrow, .primary, .choices button {
  display: flex;
  align-items: center;
  gap: 9px;
}
.toolbar { justify-content: space-between; }
.back-link { text-decoration: none; }
.sound { min-height: 44px; padding: 0; color: var(--muted); background: transparent; font-size: .8125rem; }
.sound:hover { color: var(--ink); }
.heading { gap: 24px; margin: 9px 0 28px; }
h1 { font-size: clamp(2.6rem, 4.4vw, 3.75rem); line-height: 1.12; letter-spacing: -.065em; font-weight: 600; }
.local { border-left: 1px solid var(--line); padding-left: 22px; color: var(--muted); }
.local, .help, .new-game { font-size: .875rem; }
.sound svg, .heading svg, .primary svg, .legend svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.help { margin-left: auto; background: transparent; min-height: 44px; padding: 0; }
.help:hover { color: var(--accent); }
.new-game { gap: 9px; min-height: 44px; padding: 9px 16px; }
.table { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(340px, 1fr); gap: clamp(24px, 4vw, 50px); align-items: start; }
.table :deep(.Red) { --tile: #fa625e; --piece: #fa353a; --light: #ff827e; }
.table :deep(.Green) { --tile: #39c389; --piece: #0eb975; --light: #62dfa1; }
.table :deep(.Yellow) { --tile: #ffc644; --piece: #ffb512; --light: #ffd169; }
.table :deep(.Blue) { --tile: #579afa; --piece: #297fff; --light: #82b6ff; }
.controls { display: grid; gap: 20px; }
.panel { border-radius: 16px; border: 1px solid #353c30; background: var(--surface); padding: 24px; }
.turn {
  position: relative;
  border-color: color-mix(in srgb, var(--tile) 38%, var(--surface));
  background: radial-gradient(ellipse at right top, color-mix(in srgb, var(--tile) 20%, transparent), transparent 85%), var(--surface);
}
.turn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(#fbffec33 .8px, transparent 1px) 0 0 / 10px 10px;
  mask-image: radial-gradient(circle at 85% 27%, black, transparent 42%);
  pointer-events: none;
}
.status { justify-content: space-between; position: relative; }
.eyebrow { color: var(--light); font-size: .69rem; letter-spacing: .15em; font-weight: 750; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 10px currentColor; }
h2 { letter-spacing: -.035em; line-height: 1.25; font-weight: 650; }
.turn h2 { font-size: 2rem; margin-block: 6px; letter-spacing: -.05em; }
.message { color: #bcc3b6; font-size: .9rem; line-height: 1.45; }
.die {
  flex: none;
  display: grid;
  grid-template: repeat(3, 1fr) / repeat(3, 1fr);
  place-items: center;
  width: 74px;
  aspect-ratio: 1;
  padding: 9px;
  margin: 0 5px 6px 0;
  background: linear-gradient(135deg, white, #f0ebda);
  box-shadow: inset 0 -2px 3px #e6dfcb, 0 5px #c8c0aa, 0 7px #918c7b, 0 12px 15px #0006;
  border-radius: 22%;
  transform: rotate(9deg);
}
.die i { width: 66%; aspect-ratio: 1; border-radius: 50%; background: #272920; box-shadow: inset 0 2px 3px #000a, 0 2px white; }
.rolling { animation: tumble .35s ease-out; }
@keyframes tumble { 50% { transform: translateY(-14px) rotate(200deg); } to { transform: rotate(369deg); } }
button { touch-action: manipulation; }
.primary, .choices { position: relative; width: 100%; min-height: 54px; margin-top: 23px; }
.primary, .choices button {
  justify-content: center;
  border-radius: 9px;
  color: #221a13;
  font-weight: 750;
  --button-color: var(--light, var(--accent));
  background: var(--button-color);
  box-shadow: 0 3px color-mix(in srgb, var(--button-color) 68%, black);
}
.turn button:focus-visible { outline-color: var(--light); }
.primary:hover:enabled, .choices button:hover { background: color-mix(in srgb, var(--button-color) 82%, white); }
.primary:disabled { cursor: wait; }
.primary:active, .choices button:active { transform: translateY(2px); box-shadow: none; }
.choices { display: flex; gap: 7px; }
.choices button { flex: 1; padding: 4px; flex-direction: column; gap: 1px; font-size: .75rem; }
.choices b { width: 22px; line-height: 22px; background: #24241c; border-radius: 50%; color: white; font-size: .875rem; }
.players { padding: 18px; }
.players-heading { justify-content: space-between; padding: 0 4px 12px; }
.players h2 { font-size: 1.25rem; }
.count { display: flex; padding: 3px; border: 1px solid var(--line); border-radius: 9px; background: var(--bg); }
.count button { width: 40px; height: 32px; border-radius: 6px; color: var(--muted); font-size: .9rem; background: transparent; font-weight: 650; }
.count button:hover { color: var(--ink); }
.count button[aria-pressed=true] { background: #394132; color: var(--ink); box-shadow: inset 0 0 0 1px #56604d; }
.row { padding: 11px 13px; gap: 12px; border: 1px solid transparent; border-radius: 9px; }
.row + .row { margin-top: 3px; }
.row.active { background: color-mix(in srgb, var(--tile) 10%, transparent); border-color: color-mix(in srgb, var(--tile) 41%, transparent); }
.row svg { color: var(--piece); }
.row strong { font-weight: 600; font-size: .95rem; }
.active strong { color: var(--light); }
.row > span { font-size: .875rem; color: #c2c7bc; font-variant-numeric: tabular-nums; }
.progress { margin-left: auto; display: flex; gap: 6px; }
.progress i { width: 11px; height: 11px; border-radius: 50%; border: 1.5px solid #717668; }
.progress .home { background: var(--light); border-color: var(--light); }
.legend { color: var(--muted); justify-content: space-evenly; font-size: .8125rem; }
.legend svg { color: var(--sage); }
dialog { width: min(425px, 92%); color: var(--ink); padding: 28px; }
dialog::backdrop { background: #080a08b8; backdrop-filter: blur(5px); }
.close { position: absolute; right: 14px; top: 14px; }
dialog p, ol { color: #c5cbbb; font-size: .9375rem; margin: 18px 0; }
ol { padding-left: 1.25rem; margin-bottom: 0; }
li + li { margin-top: 10px; }
li::marker { color: var(--accent); font-weight: 700; }
@media (min-width: 901px) and (max-height: 880px) {
  .game { max-width: clamp(860px, 100svh + 140px, 1000px); padding-top: 10px; }
  .table { grid-template-columns: 1fr 340px; gap: 34px; }
  .heading { margin: 2px 0 18px; }
  h1 { font-size: 3rem; }
  .controls { gap: 14px; }
  .turn { padding: 18px 22px 22px; }
  .players { padding: 15px; }
  .row { padding-block: 8px; }
  .primary, .choices { margin-top: 16px; }
}
@media (max-width: 900px) {
  .game { max-width: 580px; padding-block: 12px 45px; }
  .table { grid-template-columns: 1fr; gap: 28px; }
  .heading { gap: 16px; margin: 4px 0 21px; }
  .local { display: none; }
  .controls { gap: 16px; }
  .players { padding: 14px; }
  .row { padding: 7px 12px; }
  .count button { height: 38px; width: 44px; }
  .turn { padding: 17px 20px 20px; }
  .turn h2 { font-size: 1.625rem; margin-block: 2px; }
  .primary, .choices { margin-top: 14px; min-height: 49px; }
  .die { width: 59px; padding: 7px; }
}
@media (max-width: 500px) {
  h1 { font-size: 2.25rem; }
  .help, .new-game { font-size: .8rem; gap: 6px; }
  .new-game { padding: 7px 10px; min-height: 40px; }
  .heading { gap: 14px; }
  .message { font-size: .84rem; }
  .legend { font-size: .75rem; }
}
@media (max-width: 374px) {
  .heading svg { display: none; }
  .heading { gap: 10px; }
  .turn { padding: 14px; }
  .die { width: 48px; }
}
</style>
