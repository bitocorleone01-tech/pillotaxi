'use client'

import { useState, useEffect, useRef } from 'react'
import { useAppStore } from '@/lib/store'
import { MapPin, Navigation, Bike, Phone, CheckCircle, Star, User } from 'lucide-react'

export function PilotRideActive() {
  const { currentUser, currentRide, setView, setLoading, showToast, rides, setRides, setCurrentRide } = useAppStore()
  const [rating, setRating] = useState(0)
  const [showRating, setShowRating] = useState(false)
  const [clientInfo, setClientInfo] = useState<any>(null)
  const mapRef = useRef<HTMLDivElement>(null)

  const ride = currentRide || rides.find(r => r.status === 'ACCEPTED' || r.status === 'IN_PROGRESS')

  useEffect(() => {
    if (!ride) return
    setClientInfo({
      name: ride.client_name,
      phone: ride.client_phone,
    })
  }, [ride])

  useEffect(() => {
    if (!mapRef.current || !ride || typeof window === 'undefined') return
    const L = require('leaflet')

    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([ride.origin_lat, ride.origin_lng], 15)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)

    L.circleMarker([ride.origin_lat, ride.origin_lng], {
      radius: 12, fillColor: '#16a34a', color: '#fff', weight: 3, fillOpacity: 1,
    }).addTo(map).bindTooltip('Recoger cliente')

    L.circleMarker([ride.dest_lat, ride.dest_lng], {
      radius: 12, fillColor: '#ea580c', color: '#fff', weight: 3, fillOpacity: 1,
    }).addTo(map).bindTooltip('Destino')

    const bounds = L.latLngBounds([
      [ride.origin_lat, ride.origin_lng],
      [ride.dest_lat, ride.dest_lng],
    ])
    map.fitBounds(bounds, { padding: [50, 50] })

    return () => { map.remove() }
  }, [ride])

  const handlePickup = async () => {
    if (!ride) return
    setLoading(true)
    try {
      await fetch(`/api/rides/${ride.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'pickup' }),
      })
      showToast('Cliente recogido. En camino al destino.', 'success')
      // Refresh
      const res = await fetch(`/api/rides?userId=${currentUser?.id}`)
      const data = await res.json()
      setRides(data.rides || [])
      const updated = (data.rides || []).find((r: any) => r.id === ride.id)
      if (updated) setCurrentRide(updated)
    } catch {
      showToast('Error', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async () => {
    if (!ride) return
    setLoading(true)
    try {
      await fetch(`/api/rides/${ride.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'complete' }),
      })
      setShowRating(true)
    } catch {
      showToast('Error', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleRate = async () => {
    if (!currentUser || !ride || rating === 0) return
    try {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ride_id: ride.id,
          from_user_id: currentUser.id,
          to_user_id: ride.client_id,
          rating,
          comment: '',
        }),
      })
      showToast('Calificación guardada', 'success')
      setView('pilot-home')
    } catch {
      showToast('Error', 'error')
    }
  }

  if (showRating) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-8">
        <CheckCircle size={64} className="text-green-600 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Viaje completado</h1>
        <p className="text-gray-500 text-center mb-1">¿Cómo calificas al cliente?</p>
        <p className="text-2xl font-bold text-green-600 mb-6">Ganaste ${ride?.final_price || ride?.suggested_price}</p>
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4, 5].map(s => (
            <button key={s} onClick={() => setRating(s)}>
              <Star size={36} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
            </button>
          ))}
        </div>
        <button
          onClick={handleRate}
          disabled={rating === 0}
          className="w-full max-w-xs bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300 text-white font-bold py-3 rounded-xl transition-colors"
        >
          {rating === 0 ? 'Selecciona estrellas' : 'Enviar calificación'}
        </button>
      </div>
    )
  }

  if (!ride) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">No hay viaje activo</p>
          <button onClick={() => setView('pilot-home')} className="text-orange-600 font-semibold mt-2">
            Ver disponibles
          </button>
        </div>
      </div>
    )
  }

  const isInProgress = ride.status === 'IN_PROGRESS'

  return (
    <div className="min-h-screen bg-white">
      <div ref={mapRef} style={{ height: '40vh' }} className="bg-gray-100" />

      <div className={`text-center py-2 ${isInProgress ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
        <p className="font-bold text-sm">
          {isInProgress ? '🛣️ En camino al destino' : '📍 Ve a recoger al cliente'}
        </p>
      </div>

      {/* Client info */}
      {clientInfo && (
        <div className="px-5 py-4">
          <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-4">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <User size={28} className="text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{clientInfo.name}</h3>
              <p className="text-lg font-extrabold text-green-600">${ride.final_price || ride.suggested_price}</p>
            </div>
            {clientInfo.phone && (
              <a href={`tel:${clientInfo.phone}`} className="bg-green-100 rounded-full p-3">
                <Phone size={20} className="text-green-600" />
              </a>
            )}
          </div>
        </div>
      )}

      <div className="px-5 pb-28">
        <div className="bg-white border rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <MapPin size={18} className="text-green-600 flex-shrink-0" />
            <span className="text-sm text-gray-700">{ride.origin_address}</span>
          </div>
          <div className="border-l-2 border-gray-200 ml-1 h-3" />
          <div className="flex items-center gap-3">
            <Navigation size={18} className="text-orange-600 flex-shrink-0" />
            <span className="text-sm text-gray-700">{ride.dest_address}</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t p-4 z-40">
        {!isInProgress ? (
          <button
            onClick={handlePickup}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Bike size={20} />
            Cliente recogido - Iniciar viaje
          </button>
        ) : (
          <button
            onClick={handleComplete}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <CheckCircle size={20} />
            Llegué al destino
          </button>
        )}
      </div>
    </div>
  )
}
