'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { Clock, RefreshCw, Bike, Star, Phone, MapPin, Navigation, Loader2, X } from 'lucide-react'

export function ClientOffers() {
  const { currentUser, setView, setCurrentRide, setLoading, showToast, offers, setOffers, rides, setRides } = useAppStore()
  const [loading, setLoadingLocal] = useState(false)
  const [pollCount, setPollCount] = useState(0)

  const fetchOffers = useCallback(async () => {
    if (!currentUser) return
    setLoadingLocal(true)
    try {
      // Find current requested ride
      const ridesRes = await fetch(`/api/rides?userId=${currentUser.id}`)
      const ridesData = await ridesRes.json()
      const myRides = ridesData.rides || []
      setRides(myRides)

      const requested = myRides.find((r: any) => r.status === 'REQUESTED')
      if (!requested) {
        // Check if ride was accepted
        const accepted = myRides.find((r: any) => r.status === 'ACCEPTED' || r.status === 'IN_PROGRESS')
        if (accepted) {
          setCurrentRide(accepted)
          showToast('Un piloto aceptó tu viaje', 'success')
          setView('client-ride')
          return
        }
        setLoadingLocal(false)
        return
      }

      setCurrentRide(requested)

      // Fetch offers for this ride
      const offersRes = await fetch(`/api/offers?rideId=${requested.id}`)
      const offersData = await offersRes.json()
      setOffers(offersData.offers || [])
    } catch {
      showToast('Error al cargar', 'error')
    } finally {
      setLoadingLocal(false)
    }
  }, [currentUser, setCurrentRide, setOffers, setRides, showToast, setView])

  useEffect(() => {
    fetchOffers()
    const interval = setInterval(() => {
      setPollCount(c => c + 1)
      fetchOffers()
    }, 5000)
    return () => clearInterval(interval)
  }, [fetchOffers])

  const handleAcceptOffer = async (offer: any) => {
    setLoading(true)
    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'accept_offer',
          ride_id: offer.ride_id,
          client_accept: { offerId: offer.id },
        }),
      })
      const data = await res.json()
      if (data.success) {
        showToast('Piloto aceptado. Va en camino.', 'success')
        // Fetch updated ride
        const ridesRes = await fetch(`/api/rides?userId=${currentUser?.id}`)
        const ridesData = await ridesRes.json()
        const accepted = (ridesData.rides || []).find((r: any) => r.status === 'ACCEPTED')
        if (accepted) {
          setCurrentRide(accepted)
          setView('client-ride')
        }
      }
    } catch {
      showToast('Error al aceptar', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!currentUser) return
    setLoading(true)
    try {
      const ridesRes = await fetch(`/api/rides?userId=${currentUser.id}`)
      const ridesData = await ridesRes.json()
      const requested = (ridesData.rides || []).find((r: any) => r.status === 'REQUESTED')
      if (requested) {
        await fetch(`/api/rides/${requested.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'cancel' }),
        })
        showToast('Viaje cancelado', 'info')
        setView('client-home')
      }
    } catch {
      showToast('Error al cancelar', 'error')
    } finally {
      setLoading(false)
    }
  }

  const ride = rides.find(r => r.status === 'REQUESTED')

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white px-5 py-4">
        <h1 className="text-xl font-bold">Buscando piloto...</h1>
        <p className="text-green-100 text-sm mt-0.5">Espera las ofertas de los pilotos</p>
      </div>

      {ride && (
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <MapPin size={14} className="text-green-600" />
            <span className="text-xs text-gray-600 truncate">{ride.origin_address}</span>
          </div>
          <div className="flex items-center gap-2">
            <Navigation size={14} className="text-orange-600" />
            <span className="text-xs text-gray-600 truncate">{ride.dest_address}</span>
          </div>
          <div className="mt-1">
            <span className="text-xs font-bold text-green-700">Precio sugerido: ${ride.suggested_price}</span>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <Loader2 size={32} className="text-green-600 animate-spin mx-auto mb-2" />
          <p className="text-gray-500 text-sm">Esperando pilotos disponibles...</p>
          <p className="text-gray-400 text-xs mt-1">Se actualiza cada 5 segundos</p>
        </div>
      </div>

      {/* Offers */}
      {offers.length > 0 && (
        <div className="px-5">
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Ofertas recibidas ({offers.length})
          </h2>
          <div className="space-y-3">
            {offers.map((offer: any) => (
              <div key={offer.id} className="bg-white border-2 border-gray-100 rounded-xl p-4 hover:border-green-200 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-orange-100 rounded-full flex items-center justify-center">
                      <Bike size={22} className="text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm">{offer.pilot_name}</h3>
                      <p className="text-xs text-gray-500">
                        {offer.pilot_plate && <span className="mr-2">{offer.pilot_color} {offer.pilot_plate}</span>}
                        {offer.pilot_phone && <span className="mr-1">{offer.pilot_phone}</span>}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-green-600">${offer.price}</p>
                    {offer.price > (ride?.suggested_price || 0) && (
                      <p className="text-[10px] text-orange-500">+${offer.price - (ride?.suggested_price || 0)} extra</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleAcceptOffer(offer)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Aceptar ${offer.price}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {offers.length === 0 && !loading && (
        <div className="text-center px-5 py-4">
          <p className="text-gray-400 text-sm">Aún no hay ofertas. Espera un momento...</p>
        </div>
      )}

      {/* Cancel button */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t p-4">
        <button
          onClick={handleCancel}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <X size={18} />
          Cancelar viaje
        </button>
      </div>
    </div>
  )
}
