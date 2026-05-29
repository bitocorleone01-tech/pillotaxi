import { create } from 'zustand'

export type UserRole = 'CLIENT' | 'PILOT'

export type AppView =
  | 'landing'
  | 'register'
  | 'login'
  | 'client-home'
  | 'client-request'
  | 'client-offers'
  | 'client-ride'
  | 'client-history'
  | 'pilot-home'
  | 'pilot-ride'
  | 'pilot-history'
  | 'profile'

export interface User {
  id: string
  name: string
  phone: string
  role: UserRole
  lat: number | null
  lng: number | null
  status: string
  vehiclePlate: string
  vehicleColor: string
}

export interface Ride {
  id: string
  client_id: string
  pilot_id: string | null
  origin_lat: number
  origin_lng: number
  origin_address: string
  dest_lat: number
  dest_lng: number
  dest_address: string
  suggested_price: number
  final_price: number | null
  status: string
  created_at: string
  completed_at: string | null
  client_name?: string
  pilot_name?: string
  pilot_phone?: string
  pilot_plate?: string
  pilot_color?: string
}

export interface Offer {
  id: string
  ride_id: string
  pilot_id: string
  pilot_name?: string
  pilot_phone?: string
  pilot_plate?: string
  pilot_color?: string
  pilot_rating?: number
  price: number
  status: string
  created_at: string
}

export interface Review {
  id: string
  ride_id: string
  from_user_id: string
  to_user_id: string
  rating: number
  comment: string
  created_at: string
}

interface Toast {
  message: string
  type: 'success' | 'error' | 'info'
}

interface AppState {
  currentView: AppView
  currentUser: User | null
  isLoading: boolean
  rides: Ride[]
  currentRide: Ride | null
  offers: Offer[]
  toast: Toast | null

  setView: (view: AppView) => void
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  setRides: (rides: Ride[]) => void
  setCurrentRide: (ride: Ride | null) => void
  setOffers: (offers: Offer[]) => void
  showToast: (message: string, type?: Toast['type']) => void
  updateUserData: (data: Partial<User>) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentView: 'landing',
  currentUser: null,
  isLoading: false,
  rides: [],
  currentRide: null,
  offers: [],
  toast: null,

  setView: (view) => set({ currentView: view }),
  setUser: (user) => set({ currentUser: user }),
  setLoading: (loading) => set({ isLoading: loading }),
  setRides: (rides) => set({ rides }),
  setCurrentRide: (ride) => set({ currentRide: ride }),
  setOffers: (offers) => set({ offers }),
  showToast: (message, type = 'info') => {
    set({ toast: { message, type } })
    setTimeout(() => set({ toast: null }), 3000)
  },
  updateUserData: (data) =>
    set((state) => ({
      currentUser: state.currentUser ? { ...state.currentUser, ...data } : null,
    })),
}))
