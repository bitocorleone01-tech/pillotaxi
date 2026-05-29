'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Chrome, AlertTriangle, ExternalLink, Copy, Check, X } from 'lucide-react'

function isFacebookBrowser(): boolean {
  const ua = navigator.userAgent || navigator.vendor || ''
  const referrer = document.referrer || ''
  return /FBAN|FBAV|FB_IAB|Instagram/i.test(ua) || referrer.includes('facebook.com') || referrer.includes('fb.com')
}

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true
}

export function BrowserDetect() {
  const [showOverlay, setShowOverlay] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [alreadyDismissed, setAlreadyDismissed] = useState(false)

  useEffect(() => {
    if (isStandalone()) return
    if (sessionStorage.getItem('browser-detect-dismissed')) {
      setAlreadyDismissed(true)
      return
    }
    if (isFacebookBrowser()) {
      setTimeout(() => setShowOverlay(true), 1000)
    }
  }, [])

  const handleOpenChrome = () => {
    const currentUrl = window.location.href
    if (/android/i.test(navigator.userAgent)) {
      window.location.href = `intent://${currentUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`
    } else {
      window.location.href = `googlechrome://navigate?url=${encodeURIComponent(currentUrl)}`
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 3000)
    } catch {
      const input = document.createElement('input')
      input.value = window.location.href
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 3000)
    }
  }

  const handleDismiss = () => {
    setShowOverlay(false)
    setAlreadyDismissed(true)
    sessionStorage.setItem('browser-detect-dismissed', 'true')
  }

  if (alreadyDismissed || !showOverlay) return null

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 text-center relative">
          <button onClick={handleDismiss} className="absolute top-3 right-3 text-white/70 hover:text-white"><X size={20} /></button>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Chrome size={36} className="text-white" />
          </div>
          <h2 className="text-white text-xl font-bold">Mejor en Chrome</h2>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
            <AlertTriangle size={20} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">El navegador de Facebook bloquea funciones de GPS y ubicación.</p>
          </div>
          <button onClick={handleOpenChrome} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2">
            <Chrome size={22} /> Abrir en Chrome <ExternalLink size={16} />
          </button>
          <button onClick={handleCopyLink} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl flex items-center justify-center gap-2">
            {isCopied ? <><Check size={20} className="text-green-500" /><span className="text-green-600">Enlace copiado</span></> : <><Copy size={20} /> Copiar enlace</>}
          </button>
          {isCopied && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
              <p className="text-xs text-blue-700"><strong>1.</strong> Abre Chrome &nbsp; <strong>2.</strong> Pega el enlace &nbsp; <strong>3.</strong> Listo</p>
            </div>
          )}
          <button onClick={handleDismiss} className="w-full text-gray-400 hover:text-gray-600 text-sm py-2">Continuar aquí (funciones limitadas)</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
