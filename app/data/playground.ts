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
    id: 'paint-mixer',
    title: 'Paint Mixer',
    description: 'A little color intuition. Mix pigments to match the target and see how long your streak lasts.',
    path: '/playground/paint-mixer',
    category: 'Color puzzle',
  },
]
