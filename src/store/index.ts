import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

import { authSlice, AuthSlice } from './slices/auth-slice'
import { organizationSlice, OrganizationSlice } from './slices/organization-slice'
import { leagueSlice, LeagueSlice } from './slices/league-slice'
import { GameSlice, gameSlice } from './slices/game-slice'
import { PlayerSlice, playerSlice } from './slices/player-slice'
import { StatsSlice, statsSlice } from './slices/stats-slice'
import { TeamSlice, teamSlice } from './slices/team-slice'
import { UISlice, uiSlice } from './slices/ui-slice'


// Combined store type
export type AppStore = AuthSlice & 
  OrganizationSlice & 
  LeagueSlice & 
  TeamSlice & 
  PlayerSlice & 
  GameSlice & 
  StatsSlice & 
  UISlice

// Create the main store
export const useAppStore = create<AppStore>()(
  devtools(
    persist(
      (set, get, api) => ({
        ...authSlice(set, get, api),
        ...organizationSlice(set, get, api),
        ...leagueSlice(set, get, api),
        ...teamSlice(set, get, api),
        ...playerSlice(set, get, api),
        ...gameSlice(set, get, api),
        ...statsSlice(set, get, api),
        ...uiSlice(set, get, api),
      }),
      {
        name: 'ezstats-store',
        partialize: (state) => ({
          // Persist only specific parts of the state
          user: state.user,
          userProfile: state.userProfile,
          currentOrganization: state.currentOrganization,
          currentLeague: state.currentLeague,
          currentTeam: state.currentTeam,
          theme: state.theme,
          sidebarOpen: state.sidebarOpen,
        }),
      }
    )
  )
)

// Export individual slice hooks for convenience
export const useAuth = () => useAppStore((state) => ({
  user: state.user,
  userProfile: state.userProfile,
  authLoading: state.authLoading,
  setUser: state.setUser,
  setUserProfile: state.setUserProfile,
  setAuthLoading: state.setAuthLoading,
  signOut: state.signOut,
  refreshProfile: state.refreshProfile,
}))

export const useOrganizations = () => useAppStore((state) => ({
  organizations: state.organizations,
  currentOrganization: state.currentOrganization,
  organizationsLoading: state.organizationsLoading,
  fetchOrganizations: state.fetchOrganizations,
  setCurrentOrganization: state.setCurrentOrganization,
  createOrganization: state.createOrganization,
}))

export const useLeagues = () => useAppStore((state) => ({
  leagues: state.leagues,
  currentLeague: state.currentLeague,
  leaguesLoading: state.leaguesLoading,
  fetchLeagues: state.fetchLeagues,
  setCurrentLeague: state.setCurrentLeague,
  createLeague: state.createLeague,
  updateLeague: state.updateLeague,
  deleteLeague: state.deleteLeague,
}))

export const useTeams = () => useAppStore((state) => ({
  teams: state.teams,
  currentTeam: state.currentTeam,
  teamsLoading: state.teamsLoading,
  fetchTeams: state.fetchTeams,
  setCurrentTeam: state.setCurrentTeam,
  createTeam: state.createTeam,
  updateTeam: state.updateTeam,
  deleteTeam: state.deleteTeam,
}))

export const usePlayers = () => useAppStore((state) => ({
  players: state.players,
  currentPlayer: state.currentPlayer,
  playersLoading: state.playersLoading,
  fetchPlayers: state.fetchPlayers,
  setCurrentPlayer: state.setCurrentPlayer,
  createPlayer: state.createPlayer,
  updatePlayer: state.updatePlayer,
  deletePlayer: state.deletePlayer,
}))

export const useGames = () => useAppStore((state) => ({
  games: state.games,
  currentGame: state.currentGame,
  gamesLoading: state.gamesLoading,
  fetchGames: state.fetchGames,
  setCurrentGame: state.setCurrentGame,
  createGame: state.createGame,
  updateGame: state.updateGame,
  deleteGame: state.deleteGame,
}))

export const useStats = () => useAppStore((state) => ({
  stats: state.stats,
  teamStats: state.teamStats,
  statsLoading: state.statsLoading,
  fetchStats: state.fetchStats,
  createStat: state.createStat,
  updateStat: state.updateStat,
  deleteStat: state.deleteStat,
}))

export const useUI = () => useAppStore((state) => ({
  sidebarOpen: state.sidebarOpen,
  theme: state.theme,
  notifications: state.notifications,
  loading: state.loading,
  setSidebarOpen: state.setSidebarOpen,
  toggleSidebar: state.toggleSidebar,
  setTheme: state.setTheme,
  addNotification: state.addNotification,
  removeNotification: state.removeNotification,
  clearNotifications: state.clearNotifications,
  setLoading: state.setLoading,
}))