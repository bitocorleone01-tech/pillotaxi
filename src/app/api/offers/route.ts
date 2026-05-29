import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const rideId = searchParams.get('rideId')
    const pilotId = searchParams.get('pilotId')

    if (rideId) {
      const result = await db.execute({
        sql: `SELECT o.*, u.name as pilot_name, u.phone as pilot_phone,
              u.vehicle_plate as pilot_plate, u.vehicle_color as pilot_color
              FROM offers o
              JOIN users u ON o.pilot_id = u.id
              WHERE o.ride_id = ? AND o.status = 'PENDING'
              ORDER BY o.price ASC`,
        args: [rideId],
      })

      const offers = result.rows.map((row: any) => ({
        id: row.id,
        ride_id: row.ride_id,
        pilot_id: row.pilot_id,
        pilot_name: row.pilot_name,
        pilot_phone: row.pilot_phone,
        pilot_plate: row.pilot_plate,
        pilot_color: row.pilot_color,
        price: row.price,
        status: row.status,
        created_at: row.created_at,
      }))

      return NextResponse.json({ offers })
    }

    if (pilotId) {
      const result = await db.execute({
        sql: `SELECT o.*, r.dest_address, r.origin_address, r.suggested_price,
              u.name as client_name
              FROM offers o
              JOIN rides r ON o.ride_id = r.id
              JOIN users u ON r.client_id = u.id
              WHERE o.pilot_id = ?
              ORDER BY o.created_at DESC
              LIMIT 20`,
        args: [pilotId],
      })

      const offers = result.rows.map((row: any) => ({
        id: row.id,
        ride_id: row.ride_id,
        pilot_id: row.pilot_id,
        price: row.price,
        status: row.status,
        created_at: row.created_at,
        origin_address: row.origin_address,
        dest_address: row.dest_address,
        suggested_price: row.suggested_price,
        client_name: row.client_name,
      }))

      return NextResponse.json({ offers })
    }

    return NextResponse.json({ error: 'Parámetros faltantes' }, { status: 400 })
  } catch (error: any) {
    console.error('Offers GET error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { action, ride_id, pilot_id, price, client_accept } = await req.json()

    if (action === 'create') {
      if (!ride_id || !pilot_id || !price) {
        return NextResponse.json({ error: 'Faltan datos' }, { status: 400 })
      }

      // Check if pilot already made an offer for this ride
      const existing = await db.execute({
        sql: 'SELECT id FROM offers WHERE ride_id = ? AND pilot_id = ? AND status = ?',
        args: [ride_id, pilot_id, 'PENDING'],
      })

      if (existing.rows.length > 0) {
        return NextResponse.json({ error: 'Ya enviaste una oferta' }, { status: 400 })
      }

      const id = `offer_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
      await db.execute({
        sql: "INSERT INTO offers (id, ride_id, pilot_id, price, status) VALUES (?, ?, ?, ?, 'PENDING')",
        args: [id, ride_id, pilot_id, price],
      })

      return NextResponse.json({ success: true, offerId: id })
    }

    // Client accepts a pilot's offer
    if (action === 'accept_offer' && client_accept) {
      const { offerId } = client_accept

      // Mark offer as accepted
      await db.execute({
        sql: "UPDATE offers SET status = 'ACCEPTED' WHERE id = ?",
        args: [offerId],
      })

      // Get offer details
      const offerResult = await db.execute({
        sql: 'SELECT * FROM offers WHERE id = ?',
        args: [offerId],
      })

      if (offerResult.rows.length > 0) {
        const offer = offerResult.rows[0]
        // Update ride with pilot and final price
        await db.execute({
          sql: "UPDATE rides SET pilot_id = ?, final_price = ?, status = 'ACCEPTED' WHERE id = ?",
          args: [offer.pilot_id, offer.price, ride_id],
        })

        // Reject all other offers for this ride
        await db.execute({
          sql: "UPDATE offers SET status = 'REJECTED' WHERE ride_id = ? AND id != ?",
          args: [ride_id, offerId],
        })
      }

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    console.error('Offers POST error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
