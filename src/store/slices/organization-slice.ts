import { StateCreator } from 'zustand'
import { Tables, Database } from '@/types/database'
import { db } from '@/lib/database'

export interface OrganizationSlice {
  // State
  organizations: Tables<'organizations'>[]
  currentOrganization: Tables<'organizations'> | null
  organizationsLoading: boolean
  
  // Actions
  setOrganizations: (organizations: Tables<'organizations'>[]) => void
  setCurrentOrganization: (organization: Tables<'organizations'> | null) => void
  setOrganizationsLoading: (loading: boolean) => void
  fetchOrganizations: (userId: string) => Promise<void>
  createOrganization: (organizationData: Database['public']['Tables']['organizations']['Insert']) => Promise<Tables<'organizations'>>
}

export const organizationSlice: StateCreator<OrganizationSlice> = (set, get) => ({
  // Initial state
  organizations: [],
  currentOrganization: null,
  organizationsLoading: false,
  
  // Actions
  setOrganizations: (organizations) => set({ organizations }),
  
  setCurrentOrganization: (organization) => set({ currentOrganization: organization }),
  
  setOrganizationsLoading: (loading) => set({ organizationsLoading: loading }),
  
  fetchOrganizations: async (userId) => {
    set({ organizationsLoading: true })
    try {
      const organizations = await db.getOrganizations(userId)
      set({ organizations })
      
      // Set current organization if none is selected
      const { currentOrganization } = get()
      if (!currentOrganization && organizations.length > 0) {
        set({ currentOrganization: organizations[0] })
      }
    } catch (error) {
      console.error('Error fetching organizations:', error)
      set({ organizations: [] })
    } finally {
      set({ organizationsLoading: false })
    }
  },
  
  createOrganization: async (organizationData) => {
    set({ organizationsLoading: true })
    try {
      const newOrganization = await db.createOrganization(organizationData)
      const { organizations } = get()
      set({ 
        organizations: [...organizations, newOrganization],
        currentOrganization: newOrganization
      })
      return newOrganization
    } catch (error) {
      console.error('Error creating organization:', error)
      throw error
    } finally {
      set({ organizationsLoading: false })
    }
  },
})