// Progress is relative to the player's start. At 50 the token turns off the
// shared track, passing through five private squares before reaching home.
export const YARD = -1
export const HOME = 56
export const TRACK_END = 50
export const sides = ['Red', 'Green', 'Yellow', 'Blue'] as const

export interface LudoPlayer {
  side: number
  name: typeof sides[number]
  tokens: number[]
}

export interface LudoGame {
  players: LudoPlayer[]
  turn: number
  die: number | null
  moves: number[]
  message: string
  won: boolean
}

export function createLudo(count: number): LudoGame {
  const players = sides.map((name, side) => ({ name, side, tokens: Array<number>(4).fill(YARD) }))
  return {
    players: count === 2 ? [players[0]!, players[2]!] : players.slice(0, count),
    turn: 0,
    die: null,
    moves: [],
    message: 'Roll a 6 to leave the yard.',
    won: false,
  }
}

export function trackIndex(side: number, progress: number) {
  return (side * 13 + progress) % 52
}

export function isSafe(index: number) {
  return index % 13 === 0 || index % 13 === 8
}

export function destination(progress: number, die: number) {
  return progress === YARD ? 0 : progress + die
}

function endTurn(game: LudoGame, message: string) {
  game.moves = []
  if (game.die === 6) {
    game.message = message + ' Roll again.'
  } else {
    game.turn = (game.turn + 1) % game.players.length
    game.message = message
  }
}

export function rollDie(game: LudoGame, die: number) {
  if (game.won || game.moves.length) return
  const player = game.players[game.turn]!
  game.die = die
  player.tokens.forEach((progress, index) => {
    if (progress === YARD ? die === 6 : progress + die <= HOME) game.moves.push(index)
  })
  if (game.moves.length) {
    game.message = `Rolled ${die}. Choose a token.`
  } else {
    endTurn(game, `${player.name} rolled ${die}. No moves.`)
  }
}

export function moveToken(game: LudoGame, index: number) {
  if (!game.die || !game.moves.includes(index)) return
  const player = game.players[game.turn]!
  const start = player.tokens[index]!
  const end = destination(start, game.die)
  player.tokens[index] = end

  const square = trackIndex(player.side, end)
  let captured = 0
  if (end <= TRACK_END && !isSafe(square)) {
    for (const opponent of game.players) {
      if (opponent === player) continue
      opponent.tokens.forEach((progress, i) => {
        if (progress >= 0 && progress <= TRACK_END && trackIndex(opponent.side, progress) === square) {
          opponent.tokens[i] = YARD
          captured++
        }
      })
    }
  }

  if (player.tokens.every(token => token === HOME)) {
    game.won = true
    game.moves = []
    game.message = 'All four tokens are home!'
    return
  }

  let message = `${player.name} moved ${game.die}.`
  if (start === YARD) message = `${player.name} left the yard.`
  if (end === HOME) message = `${player.name} got a token home!`
  if (captured) message = `${player.name} captured ${captured} ${captured === 1 ? 'token' : 'tokens'}!`
  endTurn(game, message)
}
