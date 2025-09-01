import { StateCreator } from 'zustand'
import { User } from '@supabase/supabase-js'
import { Tables } from '@/types/database'
import { db } from '@/lib/database'

export interface AuthSlice {
  // State
  user: User | null
  userProfile: Tables<'users'> | null
  authLoading: boolean
  
  // Actions
  setUser: (user: User | null) => void
  setUserProfile: (profile: Tables<'users'> | null) => void
  setAuthLoading: (loading: boolean) => void
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const authSlice: StateCreator<AuthSlice> = (set, get) => ({
  // Initial state
  user: null,
  userProfile: null,
  authLoading: false,
  
  // Actions
  setUser: (user) => set({ user }),
  
  setUserProfile: (profile) => set({ userProfile: profile }),
  
  setAuthLoading: (loading) => set({ authLoading: loading }),
  
  signOut: async () => {
    set({ authLoading: true })
    try {
      // Clear user data
      set({ user: null, userProfile: null })
      // Note: Actual sign out should be handled by the auth context
    } catch (error) {
      console.error('Error signing out:', error)
    } finally {
      set({ authLoading: false })
    }
  },
  
  refreshProfile: async () => {
    const { user } = get()
    if (!user) return
    
    set({ authLoading: true })
    try {
      const profile = await db.getUser(user.id)
      set({ userProfile: profile })
    } catch (error) {
      console.error('Error refreshing profile:', error)
    } finally {
      set({ authLoading: false })
    }
  },
})