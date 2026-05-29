import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET() {
  try {
    // Create tables
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL CHECK(role IN ('CLIENT', 'PILOT')),
        lat REAL,
        lng REAL,
        status TEXT DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'INACTIVE', 'BUSY')),
        created_at TEXT DEFAULT (datetime('now')),
        vehicle_plate TEXT DEFAULT '',
        vehicle_color TEXT DEFAULT ''
      )
    `)

    await db.execute(`
      CREATE TABLE IF NOT EXISTS rides (
        id TEXT PRIMARY KEY,
        client_id TEXT NOT NULL REFERENCES users(id),
        pilot_id TEXT REFERENCES users(id),
        origin_lat REAL NOT NULL,
        origin_lng REAL NOT NULL,
        origin_address TEXT DEFAULT '',
        dest_lat REAL NOT NULL,
        dest_lng REAL NOT NULL,
        dest_address TEXT DEFAULT '',
        suggested_price REAL NOT NULL,
        final_price REAL,
        status TEXT DEFAULT 'REQUESTED' CHECK(status IN ('REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'PICKING_UP', 'COMPLETED', 'CANCELLED')),
        created_at TEXT DEFAULT (datetime('now')),
        completed_at TEXT,
        client_rating INTEGER,
        pilot_rating INTEGER
      )
    `)

    await db.execute(`
      CREATE TABLE IF NOT EXISTS offers (
        id TEXT PRIMARY KEY,
        ride_id TEXT NOT NULL REFERENCES rides(id),
        pilot_id TEXT NOT NULL REFERENCES users(id),
        price REAL NOT NULL,
        status TEXT DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED')),
        created_at TEXT DEFAULT (datetime('now')),
        UNIQUE(ride_id, pilot_id)
      )
    `)

    await db.execute(`
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        ride_id TEXT NOT NULL REFERENCES rides(id),
        from_user_id TEXT NOT NULL REFERENCES users(id),
        to_user_id TEXT NOT NULL REFERENCES users(id),
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        comment TEXT DEFAULT '',
        created_at TEXT DEFAULT (datetime('now'))
      )
    `)

    // Seed demo users
    const clients = [
      { id: 'client_1', name: 'María García', phone: '5551001001', role: 'CLIENT' },
      { id: 'client_2', name: 'Juan López', phone: '5551001002', role: 'CLIENT' },
    ]

    const pilots = [
      { id: 'pilot_1', name: 'Pedro Martínez', phone: '5552002001', role: 'PILOT', plate: 'M-123-ABC', color: 'Rojo' },
      { id: 'pilot_2', name: 'Carlos Sánchez', phone: '5552002002', role: 'PILOT', plate: 'M-456-DEF', color: 'Negro' },
      { id: 'pilot_3', name: 'Roberto Díaz', phone: '5552002003', role: 'PILOT', plate: 'M-789-GHI', color: 'Blanco' },
    ]

    for (const u of [...clients, ...pilots]) {
      await db.execute({
        sql: `INSERT OR IGNORE INTO users (id, name, phone, role, vehicle_plate, vehicle_color)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [u.id, u.name, u.phone, u.role, (u as any).plate || '', (u as any).color || ''],
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Tablas creadas y datos de ejemplo insertados',
      users: { clients: clients.length, pilots: pilots.length },
    })
  } catch (error: any) {
    console.error('Seed error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
