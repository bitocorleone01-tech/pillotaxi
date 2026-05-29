import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function PATCH(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const rideId = searchParams.get('id')
    const body = await req.json()
    const { action, pilot_id, final_price, status } = body

    if (!rideId) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    }

    if (action === 'accept') {
      await db.execute({
        sql: `UPDATE rides SET pilot_id = ?, final_price = ?, status = 'ACCEPTED'
              WHERE id = ? AND status = 'REQUESTED'`,
        args: [pilot_id, final_price, rideId],
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'pickup') {
      await db.execute({
        sql: "UPDATE rides SET status = 'IN_PROGRESS' WHERE id = ? AND status = 'ACCEPTED'",
        args: [rideId],
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'complete') {
      await db.execute({
        sql: `UPDATE rides SET status = 'COMPLETED', completed_at = datetime('now')
              WHERE id = ?`,
        args: [rideId],
      })
      return NextResponse.json({ success: true })
    }

    if (action === 'cancel') {
      await db.execute({
        sql: "UPDATE rides SET status = 'CANCELLED' WHERE id = ? AND status IN ('REQUESTED', 'ACCEPTED')",
        args: [rideId],
      })
      return NextResponse.json({ success: true })
    }

    if (status) {
      await db.execute({
        sql: 'UPDATE rides SET status = ? WHERE id = ?',
        args: [status, rideId],
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    console.error('Ride update error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
