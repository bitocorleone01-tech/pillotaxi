'use client'

import { useState, useEffect } from 'react'
import { X, Download, Smartphone } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showBanner, setShowBanner] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const wasDismissed = localStorage.getItem('pwa-install-dismissed')
    if (wasDismissed) {
      const dismissedTime = parseInt(wasDismissed)
      if (Date.now() - dismissedTime < 7 * 24 * 60 * 60 * 1000) {
        setDismissed(true)
        return
      }
      localStorage.removeItem('pwa-install-dismissed')
    }
    if (window.matchMedia('(display-mode: standalone)').matches) return

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setTimeout(() => setShowBanner(true), 3000)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => {
      setShowBanner(false)
      setDeferredPrompt(null)
    })
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setShowBanner(false)
    setDeferredPrompt(null)
  }

  const handleDismiss = () => {
    setShowBanner(false)
    setDismissed(true)
    localStorage.setItem('pwa-install-dismissed', Date.now().toString())
  }

  if (!showBanner || dismissed) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-[68px] left-0 right-0 z-[100] px-3 pb-2"
      >
        <div className="max-w-lg mx-auto bg-gradient-to-r from-green-600 to-green-500 rounded-2xl p-4 shadow-2xl border border-green-400">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <img src="/icon-192x192.png" alt="PilloTaxi" className="w-10 h-10 rounded-lg" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-bold text-sm">Instalar PilloTaxi</h3>
              <p className="text-green-100 text-xs mt-0.5">Agrega la app a tu pantalla de inicio</p>
              <button onClick={handleInstall} className="mt-2 bg-white text-green-600 font-bold text-xs px-4 py-1.5 rounded-lg flex items-center gap-1.5">
                <Download size={14} /> Instalar App
              </button>
            </div>
            <button onClick={handleDismiss} className="text-green-200 hover:text-white p-1"><X size={18} /></button>
          </div>
          {/iphone|ipad|ipod/i.test(navigator.userAgent) && (
            <div className="mt-3 pt-3 border-t border-green-400/50">
              <p className="text-green-100 text-[11px] flex items-center gap-1.5">
                <Smartphone size={12} /> Toca compartir y elige &quot;Agregar a inicio&quot;
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
