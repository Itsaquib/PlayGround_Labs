// Each space separates tiles. Letters on the same tile fire together.
export const directions = {
  N: { row: -1, col: 0, angle: 0, name: 'north' },
  E: { row: 0, col: 1, angle: 90, name: 'east' },
  S: { row: 1, col: 0, angle: 180, name: 'south' },
  W: { row: 0, col: -1, angle: 270, name: 'west' },
}

function board(name: string, rows: string[]) {
  const tiles = rows.flatMap(row => row.split(' ').map(cell =>
    [...cell].map(key => directions[key as keyof typeof directions]),
  ))
  return { name, size: rows.length, tiles }
}

export const boards = [
  board('First spark', [
    'E ES S W SW',
    'S W ES E S',
    'E S N S W',
    'N E S E N',
    'NE E E E N',
  ]),
  board('Crossroads', [
    'S W EW E S',
    'ES SE S W S',
    'N S EW N W',
    'S E NE EW N',
    'E NE W W NW',
  ]),
  board('Whirlpool', [
    'E E S W W',
    'N S E S N',
    'N ES NW S N',
    'NS E E NE N',
    'E E N W W',
  ]),
  board('Split signal', [
    'S W E S EW S',
    'ES SWE N E S W',
    'N E SE W E S',
    'S W S N W S',
    'E NE E E N WS',
    'N W EW N W NW',
  ]),
  board('Feedback', [
    'E S E EWS SE W',
    'N ES N S E S',
    'S W S E N W',
    'E S NE W S N',
    'N E S N W NS',
    'NE W E E E N',
  ]),
]

export function reactionWaves({ size, tiles }: typeof boards[number], starters: number[]) {
  const seen = new Set(starters)
  if (seen.size !== 3 || starters.length !== 3 || starters.some(index => !tiles[index])) {
    throw new Error('Choose exactly three distinct tiles.')
  }

  const waves: number[][] = []
  let wave = [...starters]
  while (wave.length) {
    waves.push(wave)
    const next: number[] = []
    for (const index of wave) {
      for (const direction of tiles[index]!) {
        const row = Math.floor(index / size) + direction.row
        const col = index % size + direction.col
        if (row < 0 || col < 0 || row >= size || col >= size) continue
        const target = row * size + col
        // Claim on arrival so two pulses in the same wave cannot queue a tile twice.
        if (seen.has(target)) continue
        seen.add(target)
        next.push(target)
      }
    }
    wave = next
  }
  return waves
}
