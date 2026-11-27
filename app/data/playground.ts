// Add a route under app/pages/playground/ and register its game here.
// The library stays deliberately empty until a playable game is available.
export interface PlaygroundGame {
  id: string
  title: string
  description: string
  path: string
  category: string
}

export const playgroundGames: PlaygroundGame[] = []
