import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function PATCH(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const offerId = searchParams.get('id')
    const body = await req.json()
    const { action } = body

    if (!offerId) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 })
    }

    if (action === 'reject') {
      await db.execute({
        sql: "UPDATE offers SET status = 'REJECTED' WHERE id = ?",
        args: [offerId],
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error: any) {
    console.error('Offer update error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
