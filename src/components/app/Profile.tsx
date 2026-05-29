'use client'

import { useAppStore } from '@/lib/store'
import { User, Bike, Phone, MapPin, LogOut, ChevronRight } from 'lucide-react'

export function Profile() {
  const { currentUser, setUser, setView, showToast } = useAppStore()

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('user')
    setView('landing')
    showToast('Sesión cerrada', 'info')
  }

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white px-5 pt-10 pb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/15 rounded-full flex items-center justify-center">
            {currentUser.role === 'PILOT' ? (
              <Bike size={32} className="text-orange-400" />
            ) : (
              <User size={32} className="text-green-400" />
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold">{currentUser.name}</h1>
            <p className="text-gray-300 text-sm flex items-center gap-1">
              <Phone size={12} /> {currentUser.phone}
            </p>
            <span className={`inline-block mt-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
              currentUser.role === 'PILOT' ? 'bg-orange-500/20 text-orange-300' : 'bg-green-500/20 text-green-300'
            }`}>
              {currentUser.role === 'PILOT' ? 'Piloto' : 'Cliente'}
            </span>
          </div>
        </div>
      </div>

      {currentUser.role === 'PILOT' && (
        <div className="px-4 py-3">
          <div className="bg-white rounded-xl p-4 space-y-3">
            <h3 className="font-bold text-gray-900 text-sm">Datos de la moto</h3>
            <div className="flex items-center gap-3">
              <Bike size={16} className="text-orange-500" />
              <div>
                <p className="text-xs text-gray-500">Placa</p>
                <p className="text-sm font-semibold text-gray-900">{currentUser.vehiclePlate || 'No registrada'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin size={16} className="text-orange-500" />
              <div>
                <p className="text-xs text-gray-500">Color</p>
                <p className="text-sm font-semibold text-gray-900">{currentUser.vehicleColor || 'No registrado'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 py-3">
        <button
          onClick={handleLogout}
          className="w-full bg-white rounded-xl p-4 flex items-center gap-3 text-red-600 hover:bg-red-50 transition-colors shadow-sm"
        >
          <LogOut size={20} />
          <span className="font-semibold">Cerrar sesión</span>
          <ChevronRight size={18} className="ml-auto" />
        </button>
      </div>

      <div className="text-center px-4 py-4">
        <p className="text-xs text-gray-400">PilloTaxi v1.0</p>
      </div>
    </div>
  )
}
