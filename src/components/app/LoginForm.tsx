'use client'

import { useState } from 'react'
import { useAppStore, UserRole } from '@/lib/store'
import { ArrowLeft, Bike, User } from 'lucide-react'

export function LoginForm() {
  const { setView, setUser, setLoading, showToast } = useAppStore()
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<UserRole>('CLIENT')

  const handleLogin = async () => {
    if (!phone.trim() || phone.length < 10) {
      showToast('Ingresa un teléfono válido (10 dígitos)', 'error')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', phone: phone.trim(), role }),
      })
      const data = await res.json()
      if (data.error) {
        showToast(data.error, 'error')
        return
      }
      setUser(data.user)
      localStorage.setItem('user', JSON.stringify(data.user))
      showToast('Bienvenido, ' + data.user.name, 'success')
      setView(role === 'CLIENT' ? 'client-home' : 'pilot-home')
    } catch {
      showToast('Error de conexión', 'error')
    } finally {
      setLoading(false)
    }
  }

  const quickLogin = (p: string, r: UserRole) => {
    setPhone(p)
    setRole(r)
    setTimeout(() => {
      const login = async () => {
        setLoading(true)
        try {
          const res = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'login', phone: p, role: r }),
          })
          const data = await res.json()
          if (data.error) {
            showToast(data.error, 'error')
            return
          }
          setUser(data.user)
          localStorage.setItem('user', JSON.stringify(data.user))
          showToast('Bienvenido, ' + data.user.name, 'success')
          setView(r === 'CLIENT' ? 'client-home' : 'pilot-home')
        } catch {
          showToast('Error de conexión', 'error')
        } finally {
          setLoading(false)
        }
      }
      login()
    }, 100)
  }

  return (
    <div className="min-h-screen bg-white px-5 pt-6">
      <button onClick={() => setView('landing')} className="flex items-center gap-2 text-gray-500 mb-6">
        <ArrowLeft size={20} />
        <span className="text-sm">Volver</span>
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Iniciar sesión</h1>
      <p className="text-gray-500 text-sm mb-6">Ingresa a tu cuenta de PilloTaxi</p>

      {/* Quick login */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6">
        <p className="text-xs text-gray-400 mb-3 font-medium">Entrada rápida (demo)</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => quickLogin('5551001001', 'CLIENT')}
            className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-xs text-left hover:border-green-400 transition-colors"
          >
            <span className="text-green-600 font-bold">👤 Cliente</span>
            <br />
            <span className="text-gray-500 font-mono">5551001001</span>
          </button>
          <button
            onClick={() => quickLogin('5552002001', 'PILOT')}
            className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-xs text-left hover:border-orange-400 transition-colors"
          >
            <span className="text-orange-600 font-bold">🏍️ Piloto</span>
            <br />
            <span className="text-gray-500 font-mono">5552002001</span>
          </button>
        </div>
      </div>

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

        <button
          onClick={handleLogin}
          className="w-full bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold py-3.5 rounded-xl transition-colors"
        >
          Iniciar sesión
        </button>
      </div>

      <div className="text-center mt-6">
        <span className="text-gray-400 text-sm">¿No tienes cuenta? </span>
        <button onClick={() => setView('register')} className="text-green-600 font-semibold text-sm">
          Regístrate
        </button>
      </div>
    </div>
  )
}
