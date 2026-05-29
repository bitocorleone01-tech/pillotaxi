'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { Bike, MapPin, Navigation, DollarSign, RefreshCw, Clock, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'

const DEFAULT_LAT = 20.0275
const DEFAULT_LNG = -97.3255

export function PilotHome() {
  const { currentUser, setView, setLoading, showToast, rides, setRides } = useAppStore()
  const [availableRides, setAvailableRides] = useState<any[]>([])
  const [loadingList, setLoadingList] = useState(true)
  const [offerPrice, setOfferPrice] = useState<Record<string, string>>({})
  const [expandedRide, setExpandedRide] = useState<string | null>(null)
  const [mapLat, setMapLat] = useState(DEFAULT_LAT)
  const [mapLng, setMapLng] = useState(DEFAULT_LNG)
  const mapRef = useRef<HTMLDivElement>(null)

  const fetchAvailable = useCallback(async () => {
    setLoadingList(true)
    try {
      const res = await fetch(`/api/rides?action=available&lat=${mapLat}&lng=${mapLng}`)
      const data = await res.json()
      setAvailableRides(data.rides || [])
    } catch {
      showToast('Error al cargar', 'error')
    } finally {
      setLoadingList(false)
    }
  }, [mapLat, mapLng, showToast])

  useEffect(() => {
    fetchAvailable()
    const interval = setInterval(fetchAvailable, 8000)
    return () => clearInterval(interval)
  }, [fetchAvailable])

  // Check if pilot has an active ride
  useEffect(() => {
    if (!currentUser) return
    const checkActive = async () => {
      const res = await fetch(`/api/rides?userId=${currentUser.id}`)
      const data = await res.json()
      setRides(data.rides || [])
      const active = (data.rides || []).find((r: any) => r.status === 'ACCEPTED' || r.status === 'IN_PROGRESS')
      if (active) {
        useAppStore.getState().setCurrentRide(active)
        setView('pilot-ride')
      }
    }
    checkActive()
    const interval = setInterval(checkActive, 5000)
    return () => clearInterval(interval)
  }, [currentUser, setRides, setView])

  const handleMakeOffer = async (ride: any) => {
    const price = parseFloat(offerPrice[ride.id] || ride.suggested_price.toString())
    if (!price || price < 1) {
      showToast('Ingresa un precio válido', 'error')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          ride_id: ride.id,
          pilot_id: currentUser?.id,
          price,
        }),
      })
      const data = await res.json()
      if (data.error) {
        showToast(data.error, 'error')
      } else {
        showToast('Oferta enviada', 'success')
        setOfferPrice(prev => ({ ...prev, [ride.id]: '' }))
      }
    } catch {
      showToast('Error al enviar oferta', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-5 py-4">
        <h1 className="text-xl font-bold">Viajes disponibles</h1>
        <p className="text-orange-100 text-sm mt-0.5">Acepta o ofrece tu precio</p>
      </div>

      {/* Stats */}
      <div className="flex gap-3 px-4 py-3">
        <div className="flex-1 bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-2xl font-bold text-orange-600">{availableRides.length}</p>
          <p className="text-xs text-gray-500">Disponibles</p>
        </div>
        <button
          onClick={fetchAvailable}
          className="bg-white rounded-xl p-3 shadow-sm active:bg-gray-50"
        >
          <RefreshCw size={20} className={`text-gray-500 ${loadingList ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Ride list */}
      {loadingList ? (
        <div className="flex justify-center py-8">
          <Loader2 size={28} className="text-orange-600 animate-spin" />
        </div>
      ) : availableRides.length === 0 ? (
        <div className="text-center py-12 px-8">
          <Bike size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No hay viajes disponibles ahora</p>
          <p className="text-gray-300 text-xs mt-1">Se actualiza automáticamente</p>
        </div>
      ) : (
        <div className="px-4 space-y-3">
          {availableRides.map((ride: any) => (
            <motion.div
              key={ride.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >
              {/* Route info */}
              <button
                onClick={() => setExpandedRide(expandedRide === ride.id ? null : ride.id)}
                className="w-full p-4 text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(ride.created_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-lg font-extrabold text-green-600">${ride.suggested_price}</span>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <MapPin size={14} className="text-green-500 flex-shrink-0" />
                  <span className="text-xs text-gray-600 truncate">{ride.origin_address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Navigation size={14} className="text-orange-500 flex-shrink-0" />
                  <span className="text-xs text-gray-600 truncate">{ride.dest_address}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Cliente: {ride.client_name}</p>
              </button>

              {/* Offer section */}
              {expandedRide === ride.id && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  className="border-t border-gray-100 p-4 bg-gray-50"
                >
                  <p className="text-xs text-gray-500 mb-2">Tu precio:</p>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                      <input
                        type="number"
                        value={offerPrice[ride.id] || ride.suggested_price}
                        onChange={(e) => setOfferPrice(prev => ({ ...prev, [ride.id]: e.target.value }))}
                        placeholder="Tu precio"
                        className="w-full border-2 border-gray-200 rounded-xl pl-7 pr-3 py-2.5 text-sm font-bold focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={() => handleMakeOffer(ride)}
                      className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors"
                    >
                      Enviar
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setOfferPrice(prev => ({ ...prev, [ride.id]: ride.suggested_price.toString() }))
                      handleMakeOffer({ ...ride, suggested_price: ride.suggested_price })
                    }}
                    className="w-full mt-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
                  >
                    Aceptar ${ride.suggested_price}
                  </button>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
