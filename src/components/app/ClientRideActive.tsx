'use client'

import { useState, useEffect, useRef } from 'react'
import { useAppStore } from '@/lib/store'
import { Bike, Phone, MapPin, Navigation, Star, CheckCircle, Loader2 } from 'lucide-react'

export function ClientRideActive() {
  const { currentUser, currentRide, setView, setLoading, showToast, rides, setRides } = useAppStore()
  const [pilotInfo, setPilotInfo] = useState<any>(null)
  const [rating, setRating] = useState(0)
  const [showRating, setShowRating] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)

  const ride = currentRide || rides.find(r => r.status === 'ACCEPTED' || r.status === 'IN_PROGRESS')

  useEffect(() => {
    const poll = async () => {
      if (!currentUser) return
      try {
        const res = await fetch(`/api/rides?userId=${currentUser.id}`)
        const data = await res.json()
        const active = (data.rides || []).find((r: any) => r.status === 'ACCEPTED' || r.status === 'IN_PROGRESS')
        if (active) {
          setRides(data.rides)
          if (!currentRide) useAppStore.getState().setCurrentRide(active)
          setPilotInfo({
            name: active.pilot_name,
            phone: active.pilot_phone,
            plate: active.pilot_plate,
            color: active.pilot_color,
          })
        } else {
          // Check if completed
          const completed = (data.rides || []).find((r: any) => r.status === 'COMPLETED')
          if (completed) {
            setShowRating(true)
            setRides(data.rides)
          }
        }
      } catch {}
    }
    poll()
    const interval = setInterval(poll, 5000)
    return () => clearInterval(interval)
  }, [currentUser, currentRide, setRides])

  useEffect(() => {
    if (!mapRef.current || !ride || typeof window === 'undefined') return
    const L = require('leaflet')

    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([ride.origin_lat, ride.origin_lng], 15)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)

    // Origin marker
    L.circleMarker([ride.origin_lat, ride.origin_lng], {
      radius: 10, fillColor: '#16a34a', color: '#fff', weight: 3, fillOpacity: 1,
    }).addTo(map).bindTooltip('Origen')

    // Destination marker
    L.circleMarker([ride.dest_lat, ride.dest_lng], {
      radius: 10, fillColor: '#ea580c', color: '#fff', weight: 3, fillOpacity: 1,
    }).addTo(map).bindTooltip('Destino')

    // Fit bounds
    const bounds = L.latLngBounds([
      [ride.origin_lat, ride.origin_lng],
      [ride.dest_lat, ride.dest_lng],
    ])
    map.fitBounds(bounds, { padding: [50, 50] })

    return () => { map.remove() }
  }, [ride])

  const handleRate = async () => {
    if (!currentUser || !ride || rating === 0) return
    try {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ride_id: ride.id,
          from_user_id: currentUser.id,
          to_user_id: ride.pilot_id,
          rating,
          comment: '',
        }),
      })
      showToast('Calificación guardada', 'success')
      setView('client-home')
    } catch {
      showToast('Error', 'error')
    }
  }

  if (showRating) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-8">
        <CheckCircle size={64} className="text-green-600 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Viaje completado</h1>
        <p className="text-gray-500 text-center mb-6">¿Cómo calificas al piloto?</p>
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
          className="w-full max-w-xs bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-bold py-3 rounded-xl transition-colors"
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
          <button onClick={() => setView('client-home')} className="text-green-600 font-semibold mt-2">
            Solicitar viaje
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Map */}
      <div ref={mapRef} style={{ height: '45vh' }} className="bg-gray-100" />

      {/* Status badge */}
      <div className={`text-center py-2 ${ride.status === 'ACCEPTED' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
        <p className="font-bold text-sm">
          {ride.status === 'ACCEPTED' ? '🏍️ Piloto en camino' : '🛣️ Viaje en progreso'}
        </p>
      </div>

      {/* Pilot info */}
      {pilotInfo && (
        <div className="px-5 py-4">
          <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-4">
            <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Bike size={28} className="text-orange-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900">{pilotInfo.name}</h3>
              <p className="text-sm text-gray-500">{pilotInfo.color} - {pilotInfo.plate}</p>
              <p className="text-sm font-bold text-green-600">Precio: ${ride.final_price || ride.suggested_price}</p>
            </div>
            {pilotInfo.phone && (
              <a href={`tel:${pilotInfo.phone}`} className="bg-green-100 rounded-full p-3">
                <Phone size={20} className="text-green-600" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Route info */}
      <div className="px-5 pb-24">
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
    </div>
  )
}
