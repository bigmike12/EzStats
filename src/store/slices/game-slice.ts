import { StateCreator } from 'zustand'
import { Tables, Database } from '@/types/database'
import { db } from '@/lib/database'

export interface GameSlice {
  // State
  games: Tables<'games'>[]
  currentGame: Tables<'games'> | null
  gamesLoading: boolean
  
  // Actions
  setGames: (games: Tables<'games'>[]) => void
  setCurrentGame: (game: Tables<'games'> | null) => void
  setGamesLoading: (loading: boolean) => void
  fetchGames: (params?: { leagueId?: string; teamId?: string; status?: string }) => Promise<void>
  createGame: (gameData: Database['public']['Tables']['games']['Insert']) => Promise<Tables<'games'>>
  updateGame: (gameId: string, gameData: Database['public']['Tables']['games']['Update']) => Promise<Tables<'games'>>
  deleteGame: (id: string) => Promise<void>
}

export const gameSlice: StateCreator<GameSlice> = (set, get) => ({
  // Initial state
  games: [],
  currentGame: null,
  gamesLoading: false,
  
  // Actions
  setGames: (games) => set({ games }),
  
  setCurrentGame: (game) => set({ currentGame: game }),
  
  setGamesLoading: (loading) => set({ gamesLoading: loading }),
  
  fetchGames: async (params) => {
    set({ gamesLoading: true })
    try {
      const games = await db.getGames(params)
      set({ games })
    } catch (error) {
      console.error('Error fetching games:', error)
      set({ games: [] })
    } finally {
      set({ gamesLoading: false })
    }
  },
  
  createGame: async (gameData) => {
    set({ gamesLoading: true })
    try {
      const newGame = await db.createGame(gameData)
      const { games } = get()
      set({ games: [...games, newGame] })
      return newGame
    } catch (error) {
      console.error('Error creating game:', error)
      throw error
    } finally {
      set({ gamesLoading: false })
    }
  },
  
  updateGame: async (id, gameData) => {
    set({ gamesLoading: true })
    try {
      const updatedGame = await db.updateGame(id, gameData)
      const { games } = get()
      set({ 
        games: games.map(game => 
          game.id === id ? updatedGame : game
        )
      })
      return updatedGame
    } catch (error) {
      console.error('Error updating game:', error)
      throw error
    } finally {
      set({ gamesLoading: false })
    }
  },
  
  deleteGame: async (id) => {
    set({ gamesLoading: true })
    try {
      await db.deleteGame(id)
      const { games } = get()
      set({ games: games.filter(game => game.id !== id) })
    } catch (error) {
      console.error('Error deleting game:', error)
      throw error
    } finally {
      set({ gamesLoading: false })
    }
  },
})