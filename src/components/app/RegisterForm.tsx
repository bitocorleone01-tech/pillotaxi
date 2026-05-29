'use client'

import { useState } from 'react'
import { useAppStore, UserRole } from '@/lib/store'
import { ArrowLeft, Bike, User } from 'lucide-react'

export function RegisterForm() {
  const { setView, setUser, setLoading, showToast } = useAppStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<UserRole>('CLIENT')
  const [vehiclePlate, setVehiclePlate] = useState('')
  const [vehicleColor, setVehicleColor] = useState('')

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim()) {
      showToast('Ingresa nombre y teléfono', 'error')
      return
    }
    if (phone.length < 10) {
      showToast('El teléfono debe tener al menos 10 dígitos', 'error')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          name: name.trim(),
          phone: phone.trim(),
          role,
          vehiclePlate: role === 'PILOT' ? vehiclePlate.trim() : '',
          vehicleColor: role === 'PILOT' ? vehicleColor.trim() : '',
        }),
      })
      const data = await res.json()
      if (data.error) {
        showToast(data.error, 'error')
        return
      }
      setUser(data.user)
      localStorage.setItem('user', JSON.stringify(data.user))
      showToast('Cuenta creada', 'success')
      setView(role === 'CLIENT' ? 'client-home' : 'pilot-home')
    } catch {
      showToast('Error de conexión', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white px-5 pt-6">
      {/* Header */}
      <button onClick={() => setView('landing')} className="flex items-center gap-2 text-gray-500 mb-6">
        <ArrowLeft size={20} />
        <span className="text-sm">Volver</span>
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Crear cuenta</h1>
      <p className="text-gray-500 text-sm mb-6">Regístrate en PilloTaxi</p>

      {/* Role selector */}
      <div className="flex gap-3 mb-5">
        <button
          onClick={() => setRole('CLIENT')}
          className={`flex-1 py-3 px-4 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${
            role === 'CLIENT' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'
          }`}
        >
          <User size={20} />
          <span className="font-semibold text-sm">Cliente</span>
        </button>
        <button
          onClick={() => setRole('PILOT')}
          className={`flex-1 py-3 px-4 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${
            role === 'PILOT' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500'
          }`}
        >
          <Bike size={20} />
          <span className="font-semibold text-sm">Piloto</span>
        </button>
      </div>

      {/* Form */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre completo</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-green-500 focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Teléfono</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="10 dígitos"
            maxLength={10}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-green-500 focus:outline-none transition-colors"
          />
        </div>

        {role === 'PILOT' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Placa de la moto</label>
              <input
                type="text"
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value)}
                placeholder="Ej: M-123-ABC"
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-green-500 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Color de la moto</label>
              <input
                type="text"
                value={vehicleColor}
                onChange={(e) => setVehicleColor(e.target.value)}
                placeholder="Ej: Rojo"
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-green-500 focus:outline-none transition-colors"
              />
            </div>
          </>
        )}

        <button
          onClick={handleRegister}
          className="w-full bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold py-3.5 rounded-xl transition-colors mt-4"
        >
          Crear cuenta
        </button>
      </div>

      <div className="text-center mt-6">
        <span className="text-gray-400 text-sm">¿Ya tienes cuenta? </span>
        <button onClick={() => setView('login')} className="text-green-600 font-semibold text-sm">
          Inicia sesión
        </button>
      </div>
    </div>
  )
}
