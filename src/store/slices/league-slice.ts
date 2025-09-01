import { StateCreator } from 'zustand'
import { Tables, Database } from '@/types/database'
import { db } from '@/lib/database'

export interface LeagueSlice {
  // State
  leagues: Tables<'leagues'>[]
  currentLeague: Tables<'leagues'> | null
  leaguesLoading: boolean
  
  // Actions
  setLeagues: (leagues: Tables<'leagues'>[]) => void
  setCurrentLeague: (league: Tables<'leagues'> | null) => void
  setLeaguesLoading: (loading: boolean) => void
  fetchLeagues: (organizationId: string) => Promise<void>
  createLeague: (leagueData: Database['public']['Tables']['leagues']['Insert']) => Promise<Tables<'leagues'>>
  updateLeague: (leagueId: string, leagueData: Database['public']['Tables']['leagues']['Update']) => Promise<Tables<'leagues'>>
  deleteLeague: (id: string) => Promise<void>
}

export const leagueSlice: StateCreator<LeagueSlice> = (set, get) => ({
  // Initial state
  leagues: [],
  currentLeague: null,
  leaguesLoading: false,
  
  // Actions
  setLeagues: (leagues) => set({ leagues }),
  
  setCurrentLeague: (league) => set({ currentLeague: league }),
  
  setLeaguesLoading: (loading) => set({ leaguesLoading: loading }),
  
  fetchLeagues: async (organizationId) => {
    set({ leaguesLoading: true })
    try {
      const leagues = await db.getLeagues(organizationId)
      set({ leagues })
    } catch (error) {
      console.error('Error fetching leagues:', error)
      set({ leagues: [] })
    } finally {
      set({ leaguesLoading: false })
    }
  },
  
  createLeague: async (leagueData) => {
    set({ leaguesLoading: true })
    try {
      const newLeague = await db.createLeague(leagueData)
      const { leagues } = get()
      set({ leagues: [...leagues, newLeague] })
      return newLeague
    } catch (error) {
      console.error('Error creating league:', error)
      throw error
    } finally {
      set({ leaguesLoading: false })
    }
  },
  
  updateLeague: async (id, leagueData) => {
    set({ leaguesLoading: true })
    try {
      const updatedLeague = await db.updateLeague(id, leagueData)
      const { leagues } = get()
      set({ 
        leagues: leagues.map(league => 
          league.id === id ? updatedLeague : league
        )
      })
      return updatedLeague
    } catch (error) {
      console.error('Error updating league:', error)
      throw error
    } finally {
      set({ leaguesLoading: false })
    }
  },
  
  deleteLeague: async (id) => {
    set({ leaguesLoading: true })
    try {
      await db.deleteLeague(id)
      const { leagues } = get()
      set({ leagues: leagues.filter(league => league.id !== id) })
    } catch (error) {
      console.error('Error deleting league:', error)
      throw error
    } finally {
      set({ leaguesLoading: false })
    }
  },
})