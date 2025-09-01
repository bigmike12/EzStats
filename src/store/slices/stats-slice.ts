import { StateCreator } from 'zustand'
import { Tables, Database } from '@/types/database'
import { db } from '@/lib/database'

export interface StatsSlice {
  // State
  stats: Tables<'player_stats'>[]
  teamStats: Tables<'team_stats'>[]
  statsLoading: boolean
  
  // Actions
  setStats: (stats: Tables<'player_stats'>[]) => void
  setTeamStats: (teamStats: Tables<'team_stats'>[]) => void
  setStatsLoading: (loading: boolean) => void
  fetchStats: (params?: { gameId?: string; playerId?: string; teamId?: string; statType?: string }) => Promise<void>
  createStat: (statData: Database['public']['Tables']['player_stats']['Insert'] | Database['public']['Tables']['team_stats']['Insert']) => Promise<Tables<'player_stats'> | Tables<'team_stats'>>
  updateStat: (statId: string, statData: Database['public']['Tables']['player_stats']['Update'] | Database['public']['Tables']['team_stats']['Update']) => Promise<Tables<'player_stats'> | Tables<'team_stats'>>
  deleteStat: (id: string) => Promise<void>
}

export const statsSlice: StateCreator<StatsSlice> = (set, get) => ({
  // Initial state
  stats: [],
  teamStats: [],
  statsLoading: false,
  
  // Actions
  setStats: (stats) => set({ stats }),
  
  setTeamStats: (teamStats) => set({ teamStats }),
  
  setStatsLoading: (loading) => set({ statsLoading: loading }),
  
  fetchStats: async (params) => {
    set({ statsLoading: true })
    try {
      const stats = await db.getStats(params)
      set({ stats })
    } catch (error) {
      console.error('Error fetching stats:', error)
      set({ stats: [] })
    } finally {
      set({ statsLoading: false })
    }
  },
  
  createStat: async (statData) => {
    set({ statsLoading: true })
    try {
      const newStat = await db.createStat(statData)
      const { stats, teamStats } = get()
      
      // Check if it's a player stat or team stat based on the data
      if ('player_id' in statData) {
        set({ stats: [...stats, newStat as Tables<'player_stats'>] })
      } else if ('team_id' in statData) {
        set({ teamStats: [...teamStats, newStat as Tables<'team_stats'>] })
      }
      
      return newStat
    } catch (error) {
      console.error('Error creating stat:', error)
      throw error
    } finally {
      set({ statsLoading: false })
    }
  },

  updateStat: async (statId, statData) => {
    set({ statsLoading: true })
    try {
      const updatedStat = await db.updateStat(statId, statData)
      const { stats, teamStats } = get()
      
      // Update in the appropriate array based on the data
      if ('player_id' in statData) {
        set({ 
          stats: stats.map(stat => 
            stat.id === statId ? updatedStat as Tables<'player_stats'> : stat
          )
        })
      } else if ('team_id' in statData) {
        set({ 
          teamStats: teamStats.map(stat => 
            stat.id === statId ? updatedStat as Tables<'team_stats'> : stat
          )
        })
      }
      
      return updatedStat
    } catch (error) {
      console.error('Error updating stat:', error)
      throw error
    } finally {
      set({ statsLoading: false })
    }
  },
  
  deleteStat: async (id) => {
    set({ statsLoading: true })
    try {
      await db.deleteStat(id)
      const { stats } = get()
      set({ stats: stats.filter(stat => stat.id !== id) })
    } catch (error) {
      console.error('Error deleting stat:', error)
      throw error
    } finally {
      set({ statsLoading: false })
    }
  },
})