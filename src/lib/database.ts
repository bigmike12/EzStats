// Client-side database utility using API routes
import { Database } from '@/types/database'

type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']

// User functions
export const db = {
  // User operations
  async getUser(userId: string) {
    const response = await fetch(`/api/users?userId=${userId}`)
    if (!response.ok) throw new Error('Failed to fetch user')
    return response.json()
  },

  async updateUser(userId: string, updates: Database['public']['Tables']['users']['Update']) {
    const response = await fetch(`/api/users`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, ...updates })
    })
    if (!response.ok) throw new Error('Failed to update user')
    return response.json()
  },

  // Organization operations
  async getOrganizations(userId: string) {
    const response = await fetch(`/api/organizations?userId=${userId}`)
    if (!response.ok) throw new Error('Failed to fetch organizations')
    return response.json()
  },

  async createOrganization(organizationData: Database['public']['Tables']['organizations']['Insert']) {
    const response = await fetch('/api/organizations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(organizationData)
    })
    if (!response.ok) throw new Error('Failed to create organization')
    return response.json()
  },

  async getOrganization(organizationId: string) {
    const response = await fetch(`/api/organizations/${organizationId}`)
    if (!response.ok) throw new Error('Failed to fetch organization')
    return response.json()
  },

  // Team operations
  async getTeams(organizationId?: string) {
    const url = organizationId ? `/api/teams?organizationId=${organizationId}` : '/api/teams'
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch teams')
    return response.json()
  },

  async createTeam(teamData: Database['public']['Tables']['teams']['Insert']) {
    const response = await fetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(teamData)
    })
    if (!response.ok) throw new Error('Failed to create team')
    return response.json()
  },

  async getTeam(teamId: string) {
    const response = await fetch(`/api/teams/${teamId}`)
    if (!response.ok) throw new Error('Failed to fetch team')
    return response.json()
  },

  async updateTeam(teamId: string, updates: Database['public']['Tables']['teams']['Update']) {
    const response = await fetch(`/api/teams/${teamId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!response.ok) throw new Error('Failed to update team')
    return response.json()
  },

  async deleteTeam(teamId: string) {
    const response = await fetch(`/api/teams/${teamId}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete team')
    return response.json()
  },

  // Player operations
  async getPlayers(teamId?: string) {
    const url = teamId ? `/api/players?teamId=${teamId}` : '/api/players'
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch players')
    return response.json()
  },

  async createPlayer(playerData: Database['public']['Tables']['players']['Insert']) {
    const response = await fetch('/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(playerData)
    })
    if (!response.ok) throw new Error('Failed to create player')
    return response.json()
  },

  async getPlayer(playerId: string) {
    const response = await fetch(`/api/players/${playerId}`)
    if (!response.ok) throw new Error('Failed to fetch player')
    return response.json()
  },

  async updatePlayer(playerId: string, updates: Database['public']['Tables']['players']['Update']) {
    const response = await fetch(`/api/players/${playerId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!response.ok) throw new Error('Failed to update player')
    return response.json()
  },

  async deletePlayer(playerId: string) {
    const response = await fetch(`/api/players/${playerId}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete player')
    return response.json()
  },

  // League operations
  async getLeagues(organizationId?: string) {
    const url = organizationId ? `/api/leagues?organizationId=${organizationId}` : '/api/leagues'
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch leagues')
    return response.json()
  },

  async createLeague(leagueData: Database['public']['Tables']['leagues']['Insert']) {
    const response = await fetch('/api/leagues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leagueData)
    })
    if (!response.ok) throw new Error('Failed to create league')
    return response.json()
  },

  async getLeague(leagueId: string) {
    const response = await fetch(`/api/leagues/${leagueId}`)
    if (!response.ok) throw new Error('Failed to fetch league')
    return response.json()
  },

  async updateLeague(leagueId: string, updates: Database['public']['Tables']['leagues']['Update']) {
    const response = await fetch(`/api/leagues/${leagueId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!response.ok) throw new Error('Failed to update league')
    return response.json()
  },

  async deleteLeague(leagueId: string) {
    const response = await fetch(`/api/leagues/${leagueId}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete league')
    return response.json()
  },

  async getLeagueTeams(leagueId: string) {
    const response = await fetch(`/api/leagues/${leagueId}/teams`)
    if (!response.ok) throw new Error('Failed to fetch league teams')
    return response.json()
  },

  async addTeamToLeague(leagueId: string, teamId: string) {
    const response = await fetch(`/api/leagues/${leagueId}/teams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId })
    })
    if (!response.ok) throw new Error('Failed to add team to league')
    return response.json()
  },

  async removeTeamFromLeague(leagueId: string, teamId: string) {
    const response = await fetch(`/api/leagues/${leagueId}/teams`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId })
    })
    if (!response.ok) throw new Error('Failed to remove team from league')
    return response.json()
  },

  // Game operations
  async getGames(params?: { leagueId?: string; teamId?: string; status?: string }) {
    const searchParams = new URLSearchParams()
    if (params?.leagueId) searchParams.set('leagueId', params.leagueId)
    if (params?.teamId) searchParams.set('teamId', params.teamId)
    if (params?.status) searchParams.set('status', params.status)
    
    const url = `/api/games${searchParams.toString() ? '?' + searchParams.toString() : ''}`
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch games')
    return response.json()
  },

  async createGame(gameData: Database['public']['Tables']['games']['Insert']) {
    const response = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gameData)
    })
    if (!response.ok) throw new Error('Failed to create game')
    return response.json()
  },

  async getGame(gameId: string) {
    const response = await fetch(`/api/games/${gameId}`)
    if (!response.ok) throw new Error('Failed to fetch game')
    return response.json()
  },

  async updateGame(gameId: string, updates: Database['public']['Tables']['games']['Update']) {
    const response = await fetch(`/api/games/${gameId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!response.ok) throw new Error('Failed to update game')
    return response.json()
  },

  async deleteGame(gameId: string) {
    const response = await fetch(`/api/games/${gameId}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete game')
    return response.json()
  },

  // Statistics operations
  async getStats(params?: { gameId?: string; playerId?: string; teamId?: string; statType?: string }) {
    const searchParams = new URLSearchParams()
    if (params?.gameId) searchParams.set('gameId', params.gameId)
    if (params?.playerId) searchParams.set('playerId', params.playerId)
    if (params?.teamId) searchParams.set('teamId', params.teamId)
    if (params?.statType) searchParams.set('statType', params.statType)
    
    const url = `/api/stats${searchParams.toString() ? '?' + searchParams.toString() : ''}`
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch stats')
    return response.json()
  },

  async createStat(statData: Database['public']['Tables']['player_stats']['Insert'] | Database['public']['Tables']['team_stats']['Insert']) {
    const response = await fetch('/api/stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statData)
    })
    if (!response.ok) throw new Error('Failed to create stat')
    return response.json()
  },

  async getStat(statId: string) {
    const response = await fetch(`/api/stats/${statId}`)
    if (!response.ok) throw new Error('Failed to fetch stat')
    return response.json()
  },

  async updateStat(statId: string, updates: Database['public']['Tables']['player_stats']['Update'] | Database['public']['Tables']['team_stats']['Update']) {
    const response = await fetch(`/api/stats/${statId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!response.ok) throw new Error('Failed to update stat')
    return response.json()
  },

  async deleteStat(statId: string) {
    const response = await fetch(`/api/stats/${statId}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete stat')
    return response.json()
  },

  // Coach operations
  async getCoaches(organizationId?: string) {
    const url = organizationId ? `/api/coaches?organizationId=${organizationId}` : '/api/coaches'
    const response = await fetch(url)
    if (!response.ok) throw new Error('Failed to fetch coaches')
    return response.json()
  },

  async inviteCoach(coachData: {
    email: string;
    full_name: string;
    organization_id: string;
    role: 'coach' | 'admin';
  }) {
    const response = await fetch('/api/coaches/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(coachData)
    })
    if (!response.ok) throw new Error('Failed to invite coach')
    return response.json()
  },

  async removeCoach(coachId: string) {
    const response = await fetch(`/api/coaches/${coachId}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to remove coach')
    return response.json()
  }
}

// Utility functions
export const dbUtils = {
  formatDate: (date: Date | string) => {
    const d = new Date(date)
    return d.toISOString().split('T')[0]
  },
  
  formatDateTime: (date: Date | string) => {
    const d = new Date(date)
    return d.toLocaleString()
  },
  
  calculateAge: (birthDate: string) => {
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    
    return age
  }
}