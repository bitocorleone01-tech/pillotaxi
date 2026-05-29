'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { History, MapPin, Navigation, DollarSign, Clock, User, TrendingUp } from 'lucide-react'

export function PilotHistory() {
  const { currentUser, showToast } = useAppStore()
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [totalEarned, setTotalEarned] = useState(0)

  useEffect(() => {
    if (!currentUser) return
    setLoading(true)
    fetch(`/api/rides?userId=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        const completed = (data.rides || []).filter((r: any) => ['COMPLETED', 'CANCELLED'].includes(r.status))
        setHistory(completed)
        const earned = completed
          .filter((r: any) => r.status === 'COMPLETED')
          .reduce((sum: number, r: any) => sum + (r.final_price || r.suggested_price || 0), 0)
        setTotalEarned(earned)
      })
      .catch(() => showToast('Error al cargar', 'error'))
      .finally(() => setLoading(false))
  }, [currentUser, showToast])

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-5 py-5 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <History size={22} className="text-orange-600" />
          Historial
        </h1>
      </div>

      {/* Earnings summary */}
      <div className="px-4 py-3">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={18} />
            <span className="text-sm font-medium">Ganancias totales</span>
          </div>
          <p className="text-3xl font-extrabold">${totalEarned}</p>
          <p className="text-orange-100 text-xs mt-1">
            {history.filter(r => r.status === 'COMPLETED').length} viajes completados
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-12 px-8">
          <History size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Aún no tienes viajes</p>
        </div>
      ) : (
        <div className="px-4 space-y-3">
          {history.map((ride: any) => (
            <div key={ride.id} className={`bg-white rounded-xl p-4 shadow-sm ${ride.status === 'COMPLETED' ? 'border-l-4 border-green-500' : 'border-l-4 border-red-400'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  ride.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {ride.status === 'COMPLETED' ? 'Completado' : 'Cancelado'}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(ride.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={14} className="text-green-500 flex-shrink-0" />
                <span className="text-xs text-gray-600 truncate">{ride.origin_address}</span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Navigation size={14} className="text-orange-500 flex-shrink-0" />
                <span className="text-xs text-gray-600 truncate">{ride.dest_address}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <span className="text-sm font-bold text-green-600">${ride.final_price || ride.suggested_price}</span>
                {ride.client_name && (
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <User size={12} /> {ride.client_name}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
