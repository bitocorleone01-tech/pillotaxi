'use client'

import { useAppStore } from '@/lib/store'
import { Bike, User, MapPin } from 'lucide-react'
import { motion } from 'framer-motion'

export function Landing() {
  const { setView } = useAppStore()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <div className="bg-gradient-to-br from-green-600 to-green-700 text-white px-6 pt-16 pb-10 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-24 h-24 bg-white/15 rounded-3xl flex items-center justify-center mx-auto mb-5 backdrop-blur-sm"
        >
          <Bike size={48} className="text-white" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-extrabold tracking-tight"
        >
          PilloTaxi
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-green-100 mt-2 text-base"
        >
          Tu mototaxi a un toque
        </motion.p>
      </div>

      {/* Role Selection */}
      <div className="flex-1 px-5 py-8 space-y-4">
        <p className="text-gray-500 text-sm text-center mb-6">Elige cómo quieres usar la app</p>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => { setView('register') }}
          className="w-full bg-white border-2 border-green-200 rounded-2xl p-5 flex items-center gap-4 active:bg-green-50 transition-colors"
        >
          <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <User size={28} className="text-green-600" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-gray-900 text-lg">Soy Cliente</h3>
            <p className="text-gray-500 text-sm">Pide una mototaxi y llegas rápido a tu destino</p>
          </div>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => { setView('register') }}
          className="w-full bg-white border-2 border-orange-200 rounded-2xl p-5 flex items-center gap-4 active:bg-orange-50 transition-colors"
        >
          <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Bike size={28} className="text-orange-600" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-gray-900 text-lg">Soy Piloto</h3>
            <p className="text-gray-500 text-sm">Gana dinero llevando pasajeros en tu moto</p>
          </div>
        </motion.button>

        {/* Login link */}
        <div className="pt-4 text-center">
          <button
            onClick={() => setView('login')}
            className="text-green-600 font-semibold text-sm hover:underline"
          >
            Ya tengo cuenta - Iniciar sesión
          </button>
        </div>

        {/* Demo accounts info */}
        <div className="mt-6 bg-gray-50 rounded-xl p-4">
          <p className="text-xs text-gray-400 text-center mb-2">Cuentas de prueba rápida</p>
          <div className="space-y-1.5">
            <button
              onClick={() => {
                setView('login')
              }}
              className="w-full text-left text-xs text-gray-500 bg-white rounded-lg px-3 py-2 border"
            >
              👤 Cliente: <span className="font-mono text-gray-700">5551001001</span>
            </button>
            <button
              onClick={() => {
                setView('login')
              }}
              className="w-full text-left text-xs text-gray-500 bg-white rounded-lg px-3 py-2 border"
            >
              🏍️ Piloto: <span className="font-mono text-gray-700">5552002001</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
