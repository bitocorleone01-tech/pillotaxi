import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { ride_id, from_user_id, to_user_id, rating, comment } = await req.json()

    if (!ride_id || !from_user_id || !to_user_id || !rating) {
      return NextResponse.json({ error: 'Faltan datos' }, { status: 400 })
    }

    const id = `rev_${Date.now()}`
    await db.execute({
      sql: `INSERT INTO reviews (id, ride_id, from_user_id, to_user_id, rating, comment)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, ride_id, from_user_id, to_user_id, rating, comment || ''],
    })

    // Update ride ratings
    const roleColumn = from_user_id === to_user_id ? '' : 'client'
    // Simple: store rating on rides table
    await db.execute({
      sql: 'UPDATE rides SET ?_rating = ? WHERE id = ?'.replace('?', roleColumn === 'client' ? 'client' : 'pilot').replace('?', rating.toString()).replace('?', ride_id),
      args: [],
    }).catch(() => {})

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Review error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
