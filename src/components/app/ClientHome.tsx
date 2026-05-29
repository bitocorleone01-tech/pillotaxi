'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { MapPin, Navigation, DollarSign, Search, Target, Loader2 } from 'lucide-react'

// Default center: Villa Lázaro Cárdenas, Puebla
const DEFAULT_LAT = 20.0275
const DEFAULT_LNG = -97.3255

export function ClientHome() {
  const { setView, currentUser, setLoading, showToast } = useAppStore()
  const [originLat, setOriginLat] = useState<number | null>(null)
  const [originLng, setOriginLng] = useState<number | null>(null)
  const [originAddress, setOriginAddress] = useState('')
  const [destLat, setDestLat] = useState<number | null>(null)
  const [destLng, setDestLng] = useState<number | null>(null)
  const [destAddress, setDestAddress] = useState('')
  const [price, setPrice] = useState('')
  const [step, setStep] = useState<'origin' | 'destination' | 'price'>('origin')
  const [useGps, setUseGps] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const tempMarkerRef = useRef<any>(null)

  const initMap = useCallback((centerLat: number, centerLng: number, picking: 'origin' | 'destination') => {
    if (!mapRef.current || typeof window === 'undefined') return

    // Remove old map
    if (mapInstance.current) {
      mapInstance.current.remove()
      mapInstance.current = null
    }

    const L = require('leaflet')

    const map = L.map(mapRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([centerLat, centerLng], 16)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map)

    // Tap to place marker
    map.on('click', (e: any) => {
      const { lat, lng } = e.latlng

      if (tempMarkerRef.current) {
        tempMarkerRef.current.setLatLng([lat, lng])
      } else {
        const icon = L.divIcon({
          html: `<div style="background:${picking === 'origin' ? '#16a34a' : '#ea580c'};width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
          className: '',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })
        tempMarkerRef.current = L.marker([lat, lng], { icon }).addTo(map)
      }

      if (picking === 'origin') {
        setOriginLat(lat)
        setOriginLng(lng)
        setOriginAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)
      } else {
        setDestLat(lat)
        setDestLng(lng)
        setDestAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)
      }
    })

    mapInstance.current = map
  }, [])

  useEffect(() => {
    if (step === 'origin') {
      setTimeout(() => initMap(DEFAULT_LAT, DEFAULT_LNG, 'origin'), 100)
    }
  }, [step, initMap])

  useEffect(() => {
    if (step === 'destination' && originLat && originLng) {
      tempMarkerRef.current = null
      initMap(originLat, originLng, 'destination')
    }
  }, [step, originLat, originLng, initMap])

  const handleGetGPS = () => {
    if (!navigator.geolocation) {
      showToast('GPS no disponible', 'error')
      return
    }
    setUseGps(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        setOriginLat(lat)
        setOriginLng(lng)
        setOriginAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)
        setUseGps(false)
        showToast('Ubicación obtenida', 'success')
      },
      () => {
        setUseGps(false)
        showToast('No se pudo obtener ubicación. Toca el mapa.', 'error')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const confirmOrigin = () => {
    if (!originLat || !originLng) {
      showToast('Toca el mapa para marcar tu punto de origen', 'error')
      return
    }
    setStep('destination')
  }

  const confirmDestination = () => {
    if (!destLat || !destLng) {
      showToast('Toca el mapa para marcar tu destino', 'error')
      return
    }
    setStep('price')
  }

  const handleRequestRide = async () => {
    const ridePrice = parseFloat(price)
    if (!ridePrice || ridePrice < 1) {
      showToast('Ingresa un precio válido', 'error')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          client_id: currentUser?.id,
          origin_lat: originLat,
          origin_lng: originLng,
          origin_address: originAddress,
          dest_lat: destLat,
          dest_lng: destLng,
          dest_address: destAddress,
          suggested_price: ridePrice,
        }),
      })
      const data = await res.json()
      if (data.error) {
        showToast(data.error, 'error')
        return
      }
      showToast('Viaje solicitado. Esperando pilotos...', 'success')
      setView('client-offers')
    } catch {
      showToast('Error al solicitar', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white px-5 py-4">
        <h1 className="text-xl font-bold">¿A dónde vas?</h1>
        <p className="text-green-100 text-sm mt-0.5">PilloTaxi te lleva</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 px-5 py-3 bg-gray-50">
        <div className={`flex items-center gap-1.5 ${step === 'origin' ? 'text-green-600' : 'text-green-500'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === 'origin' ? 'bg-green-600 text-white' : 'bg-green-500 text-white'}`}>1</div>
          <span className="text-xs font-medium">Origen</span>
        </div>
        <div className="flex-1 h-0.5 bg-gray-200" />
        <div className={`flex items-center gap-1.5 ${step === 'destination' ? 'text-green-600' : step === 'price' ? 'text-green-500' : 'text-gray-400'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === 'destination' ? 'bg-green-600 text-white' : step === 'price' ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-500'}`}>2</div>
          <span className="text-xs font-medium">Destino</span>
        </div>
        <div className="flex-1 h-0.5 bg-gray-200" />
        <div className={`flex items-center gap-1.5 ${step === 'price' ? 'text-green-600' : 'text-gray-400'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === 'price' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-500'}`}>3</div>
          <span className="text-xs font-medium">Precio</span>
        </div>
      </div>

      {/* Map area */}
      {(step === 'origin' || step === 'destination') && (
        <div className="relative">
          <div ref={mapRef} style={{ height: 'calc(100vh - 300px)', minHeight: '250px' }} className="bg-gray-100" />
          {step === 'origin' && (
            <button
              onClick={handleGetGPS}
              disabled={useGps}
              className="absolute top-3 right-3 bg-white rounded-full p-3 shadow-lg z-[1000] active:bg-gray-100"
            >
              {useGps ? <Loader2 size={20} className="text-green-600 animate-spin" /> : <Target size={20} className="text-green-600" />}
            </button>
          )}
          <div className="absolute bottom-3 left-3 right-3 bg-white rounded-xl p-3 shadow-lg z-[1000]">
            <div className="flex items-center gap-2">
              <MapPin size={18} className={step === 'origin' ? 'text-green-600' : 'text-orange-600'} />
              <span className="text-sm text-gray-500">
                {step === 'origin'
                  ? (originAddress || 'Toca el mapa para marcar tu punto de origen')
                  : (destAddress || 'Toca el mapa para marcar tu destino')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Price step */}
      {step === 'price' && (
        <div className="px-5 py-8">
          <div className="bg-green-50 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <MapPin size={16} className="text-green-600" />
              <span className="text-xs text-gray-600">Origen: {originAddress}</span>
            </div>
            <div className="flex items-center gap-2">
              <Navigation size={16} className="text-orange-600" />
              <span className="text-xs text-gray-600">Destino: {destAddress}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-100 p-4 z-40">
        {step === 'origin' && (
          <button
            onClick={confirmOrigin}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <MapPin size={20} />
            Confirmar origen
          </button>
        )}

        {step === 'destination' && (
          <div className="flex gap-3">
            <button
              onClick={() => setStep('origin')}
              className="flex-1 bg-gray-100 text-gray-700 font-semibold py-3.5 rounded-xl transition-colors"
            >
              Atrás
            </button>
            <button
              onClick={confirmDestination}
              className="flex-[2] bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation size={20} />
              Confirmar destino
            </button>
          </div>
        )}

        {step === 'price' && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <DollarSign size={24} className="text-green-600" />
              <div className="flex-1 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="¿Cuánto pagas?"
                  className="w-full border-2 border-gray-200 rounded-xl pl-8 pr-4 py-3 text-lg font-bold focus:border-green-500 focus:outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-gray-400 text-center">
              Pon un precio razonable para que más pilotos te acepten
            </p>
            <button
              onClick={handleRequestRide}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Search size={20} />
              Solicitar mototaxi
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
