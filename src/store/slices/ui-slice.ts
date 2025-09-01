import { StateCreator } from 'zustand'

export interface UISlice {
  // State
  sidebarOpen: boolean
  theme: 'light' | 'dark' | 'system'
  notifications: Notification[]
  loading: boolean
  
  // Actions
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  addNotification: (notification: Omit<Notification, 'id'>) => void
  removeNotification: (id: string) => void
  clearNotifications: () => void
  setLoading: (loading: boolean) => void
}

interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
}

export const uiSlice: StateCreator<UISlice> = (set, get) => ({
  // Initial state
  sidebarOpen: true,
  theme: 'system',
  notifications: [],
  loading: false,
  
  // Actions
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  toggleSidebar: () => {
    const { sidebarOpen } = get()
    set({ sidebarOpen: !sidebarOpen })
  },
  
  setTheme: (theme) => set({ theme }),
  
  addNotification: (notification) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newNotification = { ...notification, id }
    const { notifications } = get()
    set({ notifications: [...notifications, newNotification] })
    
    // Auto-remove notification after duration (default 5 seconds)
    const duration = notification.duration || 5000
    setTimeout(() => {
      const { notifications: currentNotifications } = get()
      set({ 
        notifications: currentNotifications.filter(n => n.id !== id) 
      })
    }, duration)
  },
  
  removeNotification: (id) => {
    const { notifications } = get()
    set({ notifications: notifications.filter(n => n.id !== id) })
  },
  
  clearNotifications: () => set({ notifications: [] }),
  
  setLoading: (loading) => set({ loading }),
})