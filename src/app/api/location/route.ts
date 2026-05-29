import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function POST(req: Request) {
  try {
    const { userId, lat, lng } = await req.json()

    if (!userId || !lat || !lng) {
      return NextResponse.json({ error: 'Faltan datos' }, { status: 400 })
    }

    await db.execute({
      sql: 'UPDATE users SET lat = ?, lng = ? WHERE id = ?',
      args: [lat, lng, userId],
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Location error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
