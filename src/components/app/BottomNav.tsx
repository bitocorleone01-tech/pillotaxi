'use client'

import { useAppStore, AppView, UserRole } from '@/lib/store'
import { Home, MapPin, ClipboardList, History, Bike, User } from 'lucide-react'
import { motion } from 'framer-motion'

export function BottomNav() {
  const { currentView, setView, currentUser, rides } = useAppStore()
  const role = currentUser?.role as UserRole

  if (currentView === 'landing' || currentView === 'register' || currentView === 'login') {
    return null
  }

  const activeRide = rides.find(r => r.status === 'ACCEPTED' || r.status === 'IN_PROGRESS' || r.status === 'PICKING_UP')
  const requestedRides = rides.filter(r => r.status === 'REQUESTED')

  const getNavItems = (): { icon: React.ReactNode; label: string; view: AppView; badge?: number }[] => {
    if (role === 'CLIENT') {
      return [
        { icon: <Home size={22} />, label: 'Inicio', view: 'client-home' },
        { icon: <ClipboardList size={22} />, label: 'Viaje', view: activeRide ? 'client-ride' : 'client-request', badge: activeRide ? 1 : 0 },
        { icon: <History size={22} />, label: 'Historial', view: 'client-history' },
        { icon: <User size={22} />, label: 'Perfil', view: 'profile' },
      ]
    }
    if (role === 'PILOT') {
      return [
        { icon: <Bike size={22} />, label: 'Disponibles', view: 'pilot-home' },
        { icon: <MapPin size={22} />, label: 'Viaje', view: activeRide ? 'pilot-ride' : 'pilot-home', badge: activeRide ? 1 : 0 },
        { icon: <History size={22} />, label: 'Historial', view: 'pilot-history' },
        { icon: <User size={22} />, label: 'Perfil', view: 'profile' },
      ]
    }
    return []
  }

  const navItems = getNavItems()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-lg mx-auto flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = currentView === item.view
          return (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className="relative flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-lg transition-colors min-w-[64px]"
            >
              <motion.div
                className="relative"
                animate={{ scale: isActive ? 1.15 : 1, y: isActive ? -2 : 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <span className={isActive ? 'text-green-600' : 'text-gray-400'}>
                  {item.icon}
                </span>
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {item.badge}
                  </span>
                )}
              </motion.div>
              <span className={`text-[11px] font-medium ${isActive ? 'text-green-600' : 'text-gray-400'}`}>
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -bottom-1 w-8 h-0.5 bg-green-600 rounded-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
