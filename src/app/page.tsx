'use client'

import { useEffect, useState } from 'react'
import { useAppStore, AppView } from '@/lib/store'
import { AnimatePresence, motion } from 'framer-motion'
import { Landing } from '@/components/app/Landing'
import { RegisterForm } from '@/components/app/RegisterForm'
import { LoginForm } from '@/components/app/LoginForm'
import { ClientHome } from '@/components/app/ClientHome'
import { ClientOffers } from '@/components/app/ClientOffers'
import { ClientRideActive } from '@/components/app/ClientRideActive'
import { ClientHistory } from '@/components/app/ClientHistory'
import { PilotHome } from '@/components/app/PilotHome'
import { PilotRideActive } from '@/components/app/PilotRideActive'
import { PilotHistory } from '@/components/app/PilotHistory'
import { Profile } from '@/components/app/Profile'
import { BottomNav } from '@/components/app/BottomNav'
import { Toast } from '@/components/app/Toast'
import { PWAInstallPrompt } from '@/components/app/PWAInstallPrompt'
import { BrowserDetect } from '@/components/app/BrowserDetect'
import { Loader2 } from 'lucide-react'

export default function Home() {
  const { currentView, currentUser, setUser, setView, isLoading } = useAppStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }

    // Hydrate from localStorage
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser)
        setUser(user)
        if (user.role === 'CLIENT') setView('client-home')
        else setView('pilot-home')
      } catch {
        localStorage.removeItem('user')
      }
    }
    requestAnimationFrame(() => setMounted(true))
  }, [])

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-2xl flex items-center justify-center">
            <span className="text-3xl">🏍️</span>
          </div>
          <p className="text-gray-400 text-sm">Cargando...</p>
        </div>
      </div>
    )
  }

  const renderView = () => {
    switch (currentView) {
      case 'landing': return <Landing />
      case 'register': return <RegisterForm />
      case 'login': return <LoginForm />
      case 'client-home': return <ClientHome />
      case 'client-request': return <ClientHome />
      case 'client-offers': return <ClientOffers />
      case 'client-ride': return <ClientRideActive />
      case 'client-history': return <ClientHistory />
      case 'pilot-home': return <PilotHome />
      case 'pilot-ride': return <PilotRideActive />
      case 'pilot-history': return <PilotHistory />
      case 'profile': return <Profile />
      default: return <Landing />
    }
  }

  return (
    <div className="min-h-screen bg-white max-w-lg mx-auto relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>

      <BottomNav />
      <PWAInstallPrompt />
      <BrowserDetect />
      <Toast />

      {isLoading && (
        <div className="fixed inset-0 bg-black/30 z-[200] flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 flex flex-col items-center gap-3 shadow-xl">
            <Loader2 size={32} className="text-green-600 animate-spin" />
            <p className="text-sm text-gray-600 font-medium">Cargando...</p>
          </div>
        </div>
      )}
    </div>
  )
}
