import { StateCreator } from 'zustand'
import { Tables, Database } from '@/types/database'
import { db } from '@/lib/database'

export interface PlayerSlice {
  // State
  players: Tables<'players'>[]
  currentPlayer: Tables<'players'> | null
  playersLoading: boolean
  
  // Actions
  setPlayers: (players: Tables<'players'>[]) => void
  setCurrentPlayer: (player: Tables<'players'> | null) => void
  setPlayersLoading: (loading: boolean) => void
  fetchPlayers: (teamId?: string) => Promise<void>
  createPlayer: (playerData: Database['public']['Tables']['players']['Insert']) => Promise<Tables<'players'>>
  updatePlayer: (playerId: string, playerData: Database['public']['Tables']['players']['Update']) => Promise<Tables<'players'>>
  deletePlayer: (id: string) => Promise<void>
}

export const playerSlice: StateCreator<PlayerSlice> = (set, get) => ({
  // Initial state
  players: [],
  currentPlayer: null,
  playersLoading: false,
  
  // Actions
  setPlayers: (players) => set({ players }),
  
  setCurrentPlayer: (player) => set({ currentPlayer: player }),
  
  setPlayersLoading: (loading) => set({ playersLoading: loading }),
  
  fetchPlayers: async (teamId) => {
    set({ playersLoading: true })
    try {
      const players = await db.getPlayers(teamId)
      set({ players })
    } catch (error) {
      console.error('Error fetching players:', error)
      set({ players: [] })
    } finally {
      set({ playersLoading: false })
    }
  },
  
  createPlayer: async (playerData) => {
    set({ playersLoading: true })
    try {
      const newPlayer = await db.createPlayer(playerData)
      const { players } = get()
      set({ players: [...players, newPlayer] })
      return newPlayer
    } catch (error) {
      console.error('Error creating player:', error)
      throw error
    } finally {
      set({ playersLoading: false })
    }
  },
  
  updatePlayer: async (id, playerData) => {
    set({ playersLoading: true })
    try {
      const updatedPlayer = await db.updatePlayer(id, playerData)
      const { players } = get()
      set({ 
        players: players.map(player => 
          player.id === id ? updatedPlayer : player
        )
      })
      return updatedPlayer
    } catch (error) {
      console.error('Error updating player:', error)
      throw error
    } finally {
      set({ playersLoading: false })
    }
  },
  
  deletePlayer: async (id) => {
    set({ playersLoading: true })
    try {
      await db.deletePlayer(id)
      const { players } = get()
      set({ players: players.filter(player => player.id !== id) })
    } catch (error) {
      console.error('Error deleting player:', error)
      throw error
    } finally {
      set({ playersLoading: false })
    }
  },
})