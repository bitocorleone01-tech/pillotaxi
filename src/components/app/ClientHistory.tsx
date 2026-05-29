'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { History, MapPin, Navigation, Clock, Bike, ChevronRight } from 'lucide-react'

export function ClientHistory() {
  const { currentUser, showToast } = useAppStore()
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) return
    setLoading(true)
    fetch(`/api/rides?userId=${currentUser.id}`)
      .then(res => res.json())
      .then(data => {
        setHistory((data.rides || []).filter((r: any) => ['COMPLETED', 'CANCELLED'].includes(r.status)))
      })
      .catch(() => showToast('Error al cargar historial', 'error'))
      .finally(() => setLoading(false))
  }, [currentUser, showToast])

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'COMPLETED': return { text: 'Completado', color: 'bg-green-100 text-green-700' }
      case 'CANCELLED': return { text: 'Cancelado', color: 'bg-red-100 text-red-700' }
      default: return { text: status, color: 'bg-gray-100 text-gray-600' }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-5 py-5 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <History size={22} className="text-green-600" />
          Mis viajes
        </h1>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-12 px-8">
          <History size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Aún no tienes viajes</p>
        </div>
      ) : (
        <div className="px-4 py-4 space-y-3">
          {history.map((ride: any) => {
            const statusInfo = getStatusLabel(ride.status)
            return (
              <div key={ride.id} className="bg-white rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusInfo.color}`}>
                    {statusInfo.text}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(ride.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-1.5">
                  <MapPin size={14} className="text-green-500 flex-shrink-0" />
                  <span className="text-xs text-gray-600 truncate">{ride.origin_address}</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Navigation size={14} className="text-orange-500 flex-shrink-0" />
                  <span className="text-xs text-gray-600 truncate">{ride.dest_address}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="text-sm font-bold text-green-600">${ride.final_price || ride.suggested_price}</span>
                  {ride.pilot_name && (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Bike size={12} /> {ride.pilot_name}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
