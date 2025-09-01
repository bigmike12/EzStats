import { StateCreator } from 'zustand'
import { Tables, Database } from '@/types/database'
import { db } from '@/lib/database'

export interface TeamSlice {
  // State
  teams: Tables<'teams'>[]
  currentTeam: Tables<'teams'> | null
  teamsLoading: boolean
  
  // Actions
  setTeams: (teams: Tables<'teams'>[]) => void
  setCurrentTeam: (team: Tables<'teams'> | null) => void
  setTeamsLoading: (loading: boolean) => void
  fetchTeams: (leagueId: string) => Promise<void>
  createTeam: (teamData: Database['public']['Tables']['teams']['Insert']) => Promise<Tables<'teams'>>
  updateTeam: (teamId: string, teamData: Database['public']['Tables']['teams']['Update']) => Promise<Tables<'teams'>>
  deleteTeam: (id: string) => Promise<void>
}

export const teamSlice: StateCreator<TeamSlice> = (set, get) => ({
  // Initial state
  teams: [],
  currentTeam: null,
  teamsLoading: false,
  
  // Actions
  setTeams: (teams) => set({ teams }),
  
  setCurrentTeam: (team) => set({ currentTeam: team }),
  
  setTeamsLoading: (loading) => set({ teamsLoading: loading }),
  
  fetchTeams: async (leagueId) => {
    set({ teamsLoading: true })
    try {
      const teams = await db.getTeams(leagueId)
      set({ teams })
    } catch (error) {
      console.error('Error fetching teams:', error)
      set({ teams: [] })
    } finally {
      set({ teamsLoading: false })
    }
  },
  
  createTeam: async (teamData) => {
    set({ teamsLoading: true })
    try {
      const newTeam = await db.createTeam(teamData)
      const { teams } = get()
      set({ teams: [...teams, newTeam] })
      return newTeam
    } catch (error) {
      console.error('Error creating team:', error)
      throw error
    } finally {
      set({ teamsLoading: false })
    }
  },
  
  updateTeam: async (id, teamData) => {
    set({ teamsLoading: true })
    try {
      const updatedTeam = await db.updateTeam(id, teamData)
      const { teams } = get()
      set({ 
        teams: teams.map(team => 
          team.id === id ? updatedTeam : team
        )
      })
      return updatedTeam
    } catch (error) {
      console.error('Error updating team:', error)
      throw error
    } finally {
      set({ teamsLoading: false })
    }
  },
  
  deleteTeam: async (id) => {
    set({ teamsLoading: true })
    try {
      await db.deleteTeam(id)
      const { teams } = get()
      set({ teams: teams.filter(team => team.id !== id) })
    } catch (error) {
      console.error('Error deleting team:', error)
      throw error
    } finally {
      set({ teamsLoading: false })
    }
  },
})