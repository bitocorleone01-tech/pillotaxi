import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'

export async function POST(req: NextRequest) {
  try {
    const { action, name, phone, role, vehiclePlate, vehicleColor } = await req.json()

    if (action === 'register') {
      if (!name || !phone || !role) {
        return NextResponse.json({ error: 'Faltan datos' }, { status: 400 })
      }

      const existing = await db.execute({
        sql: 'SELECT id FROM users WHERE phone = ?',
        args: [phone],
      })

      if (existing.rows.length > 0) {
        return NextResponse.json({ error: 'Ese teléfono ya está registrado' }, { status: 400 })
      }

      const id = uuidv4()
      await db.execute({
        sql: `INSERT INTO users (id, name, phone, role, vehicle_plate, vehicle_color)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [id, name, phone, role, vehiclePlate || '', vehicleColor || ''],
      })

      const user = { id, name, phone, role, lat: null, lng: null, status: 'ACTIVE', vehiclePlate: vehiclePlate || '', vehicleColor: vehicleColor || '' }
      return NextResponse.json({ user })
    }

    if (action === 'login') {
      if (!phone || !role) {
        return NextResponse.json({ error: 'Faltan datos' }, { status: 400 })
      }

      const result = await db.execute({
        sql: 'SELECT * FROM users WHERE phone = ? AND role = ?',
        args: [phone, role],
      })

      if (result.rows.length === 0) {
        return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
      }

      const row = result.rows[0]
      const user = {
        id: row.id as string,
        name: row.name as string,
        phone: row.phone as string,
        role: row.role as string,
        lat: row.lat as number | null,
        lng: row.lng as number | null,
        status: row.status as string,
        vehiclePlate: (row.vehicle_plate as string) || '',
        vehicleColor: (row.vehicle_color as string) || '',
      }
      return NextResponse.json({ user })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    console.error('Auth error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
