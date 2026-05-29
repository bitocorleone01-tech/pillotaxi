import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const action = searchParams.get('action')
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    const radius = searchParams.get('radius') || '10'

    // Get available rides for pilot (nearby)
    if (action === 'available' && lat && lng) {
      const result = await db.execute({
        sql: `SELECT r.*, u.name as client_name, u.phone as client_phone
              FROM rides r
              JOIN users u ON r.client_id = u.id
              WHERE r.status = 'REQUESTED'
              AND r.pilot_id IS NULL
              ORDER BY r.created_at DESC
              LIMIT 20`,
        args: [],
      })

      const rides = result.rows.map((row: any) => ({
        id: row.id,
        client_id: row.client_id,
        pilot_id: row.pilot_id,
        origin_lat: row.origin_lat,
        origin_lng: row.origin_lng,
        origin_address: row.origin_address,
        dest_lat: row.dest_lat,
        dest_lng: row.dest_lng,
        dest_address: row.dest_address,
        suggested_price: row.suggested_price,
        final_price: row.final_price,
        status: row.status,
        created_at: row.created_at,
        completed_at: row.completed_at,
        client_name: row.client_name,
        client_phone: row.client_phone,
      }))

      return NextResponse.json({ rides })
    }

    // Get rides by user
    if (userId) {
      const result = await db.execute({
        sql: `SELECT r.*,
              c.name as client_name, c.phone as client_phone,
              p.name as pilot_name, p.phone as pilot_phone, p.vehicle_plate as pilot_plate, p.vehicle_color as pilot_color
              FROM rides r
              LEFT JOIN users c ON r.client_id = c.id
              LEFT JOIN users p ON r.pilot_id = p.id
              WHERE (r.client_id = ? OR r.pilot_id = ?)
              ORDER BY r.created_at DESC`,
        args: [userId, userId],
      })

      const rides = result.rows.map((row: any) => ({
        id: row.id,
        client_id: row.client_id,
        pilot_id: row.pilot_id,
        origin_lat: row.origin_lat,
        origin_lng: row.origin_lng,
        origin_address: row.origin_address,
        dest_lat: row.dest_lat,
        dest_lng: row.dest_lng,
        dest_address: row.dest_address,
        suggested_price: row.suggested_price,
        final_price: row.final_price,
        status: row.status,
        created_at: row.created_at,
        completed_at: row.completed_at,
        client_name: row.client_name,
        client_phone: row.client_phone,
        pilot_name: row.pilot_name,
        pilot_phone: row.pilot_phone,
        pilot_plate: row.pilot_plate,
        pilot_color: row.pilot_color,
      }))

      return NextResponse.json({ rides })
    }

    return NextResponse.json({ error: 'Parámetros faltantes' }, { status: 400 })
  } catch (error: any) {
    console.error('Rides GET error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { action, client_id, origin_lat, origin_lng, origin_address,
            dest_lat, dest_lng, dest_address, suggested_price } = await req.json()

    if (action === 'create') {
      if (!client_id || !origin_lat || !origin_lng || !dest_lat || !dest_lng || !suggested_price) {
        return NextResponse.json({ error: 'Faltan datos del viaje' }, { status: 400 })
      }

      const id = `ride_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
      await db.execute({
        sql: `INSERT INTO rides (id, client_id, origin_lat, origin_lng, origin_address, dest_lat, dest_lng, dest_address, suggested_price, status)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'REQUESTED')`,
        args: [id, client_id, origin_lat, origin_lng, origin_address, dest_lat, dest_lng, dest_address, suggested_price],
      })

      const result = await db.execute({
        sql: 'SELECT * FROM rides WHERE id = ?',
        args: [id],
      })

      const ride = result.rows[0]
      return NextResponse.json({
        ride: {
          id: ride.id, client_id: ride.client_id, pilot_id: ride.pilot_id,
          origin_lat: ride.origin_lat, origin_lng: ride.origin_lng,
          origin_address: ride.origin_address,
          dest_lat: ride.dest_lat, dest_lng: ride.dest_lng,
          dest_address: ride.dest_address,
          suggested_price: ride.suggested_price, final_price: ride.final_price,
          status: ride.status, created_at: ride.created_at, completed_at: ride.completed_at,
        }
      })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    console.error('Rides POST error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
