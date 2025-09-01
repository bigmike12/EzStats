// Local storage utility for persisting application data

interface StorageData {
  teams: any[]
  leagues: any[]
  players: any[]
  organizations: any[]
  lastUpdated: string
}

const STORAGE_KEY = 'ezstats_data'
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes in milliseconds

export const localStorage = {
  // Save data to localStorage
  saveData(data: Partial<StorageData>) {
    if (typeof window === 'undefined') return
    
    try {
      const existingData = this.getData()
      const updatedData = {
        ...existingData,
        ...data,
        lastUpdated: new Date().toISOString()
      }
      
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData))
    } catch (error) {
      console.error('Failed to save data to localStorage:', error)
    }
  },

  // Get data from localStorage
  getData(): StorageData {
    if (typeof window === 'undefined') {
      return {
        teams: [],
        leagues: [],
        players: [],
        organizations: [],
        lastUpdated: ''
      }
    }
    
    try {
      const data = window.localStorage.getItem(STORAGE_KEY)
      if (!data) {
        return {
          teams: [],
          leagues: [],
          players: [],
          organizations: [],
          lastUpdated: ''
        }
      }
      
      return JSON.parse(data)
    } catch (error) {
      console.error('Failed to get data from localStorage:', error)
      return {
        teams: [],
        leagues: [],
        players: [],
        organizations: [],
        lastUpdated: ''
      }
    }
  },

  // Check if cached data is still valid
  isCacheValid(): boolean {
    const data = this.getData()
    if (!data.lastUpdated) return false
    
    const lastUpdated = new Date(data.lastUpdated).getTime()
    const now = new Date().getTime()
    
    return (now - lastUpdated) < CACHE_DURATION
  },

  // Clear all stored data
  clearData() {
    if (typeof window === 'undefined') return
    
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error('Failed to clear localStorage:', error)
    }
  },

  // Save teams data
  saveTeams(teams: any[]) {
    this.saveData({ teams })
  },

  // Save leagues data
  saveLeagues(leagues: any[]) {
    this.saveData({ leagues })
  },

  // Save players data
  savePlayers(players: any[]) {
    this.saveData({ players })
  },

  // Save organizations data
  saveOrganizations(organizations: any[]) {
    this.saveData({ organizations })
  },

  // Get cached teams
  getCachedTeams(): any[] {
    return this.isCacheValid() ? this.getData().teams : []
  },

  // Get cached leagues
  getCachedLeagues(): any[] {
    return this.isCacheValid() ? this.getData().leagues : []
  },

  // Get cached players
  getCachedPlayers(): any[] {
    return this.isCacheValid() ? this.getData().players : []
  },

  // Get cached organizations
  getCachedOrganizations(): any[] {
    return this.isCacheValid() ? this.getData().organizations : []
  }
}