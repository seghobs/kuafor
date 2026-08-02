import { NextResponse } from 'next/server';
import db from '@/lib/db';
import crypto from 'crypto';

export async function GET() {
  try {
    const services = await db.prepare('SELECT * FROM services').all();
    return NextResponse.json(services);
  } catch (error) {
    console.error('API Error (GET /api/services):', error);
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, price, duration, category, description } = body;

    if (!name || !price || !duration || !category || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = `s-${crypto.randomUUID().substring(0, 8)}`;
    
    await db.prepare(`
      INSERT INTO services (id, name, price, duration, category, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, price, duration, category, description);

    const newService = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);

    return NextResponse.json({ success: true, service: newService });
  } catch (error) {
    console.error('API Error (POST /api/services):', error);
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
  }
}
