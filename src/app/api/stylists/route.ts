import { NextResponse } from 'next/server';
import db from '@/lib/db';
import crypto from 'crypto';

export async function GET() {
  try {
    const stylists = await db.prepare('SELECT * FROM stylists').all();
    return NextResponse.json(stylists);
  } catch (error) {
    console.error('API Error (GET /api/stylists):', error);
    return NextResponse.json({ error: 'Failed to fetch stylists' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, specialty, rating, gradient, image } = body;

    if (!name || !specialty || !rating || !gradient) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = `st-${crypto.randomUUID().substring(0, 8)}`;

    await db.prepare(`
      INSERT INTO stylists (id, name, specialty, rating, gradient, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, specialty, parseFloat(rating), gradient, image || '');

    const newStylist = await db.prepare('SELECT * FROM stylists WHERE id = ?').get(id);

    return NextResponse.json({ success: true, stylist: newStylist });
  } catch (error) {
    console.error('API Error (POST /api/stylists):', error);
    return NextResponse.json({ error: 'Failed to create stylist' }, { status: 500 });
  }
}
