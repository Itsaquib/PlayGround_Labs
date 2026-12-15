// Add a route under app/pages/playground/ and register its game here.
export interface PlaygroundGame {
  id: string
  title: string
  description: string
  path: string
  category: string
}

export const playgroundGames: PlaygroundGame[] = [
  {
    id: 'chain-lab',
    title: 'Chain Lab',
    description: 'Pick three tiles and set off a chain reaction. Can you reach every tile on all five boards?',
    path: '/playground/chain-lab',
    category: 'Strategy puzzle',
  },
  {
    id: 'ludo',
    title: 'Ludo',
    description: 'Roll the dice and race your four tokens home. Play with 2–4 people on one device.',
    path: '/playground/ludo',
    category: 'Board game',
  },
  {
    id: 'shadow-match',
    title: 'Shadow Match',
    description: 'Move the light, turn the objects, and bring their shadows together. Match the silhouette to light up the wall.',
    path: '/playground/shadow-match',
    category: 'Spatial puzzle',
  },
  {
    id: 'power-cut',
    title: 'Power Cut',
    description: 'Rotate the wires, reconnect the circuit, and light every bulb. Find a solution in fewer moves.',
    path: '/playground/power-cut',
    category: 'Logic puzzle',
  },
  {
    id: 'paint-mixer',
    title: 'Paint Mixer',
    description: 'A little color intuition. Mix pigments to match the target and see how long your streak lasts.',
    path: '/playground/paint-mixer',
    category: 'Color puzzle',
  },
]
