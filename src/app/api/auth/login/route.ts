import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { identifier, password } = await req.json();
    if (!identifier || !password) {
      return NextResponse.json({ error: 'E-posta/Telefon veya şifre girilmedi.' }, { status: 400 });
    }

    const normalizedIdentifier = identifier.toLowerCase().trim();
    
    const user = await db.prepare(`
      SELECT * FROM users 
      WHERE (LOWER(email) = ? OR TRIM(phone) = ?) AND password = ?
    `).get(normalizedIdentifier, normalizedIdentifier, password) as any;

    if (user) {
      // Don't send password back
      const { password: _, ...userWithoutPassword } = user;
      return NextResponse.json({ success: true, user: userWithoutPassword });
    }

    return NextResponse.json({ success: false, error: 'E-posta/Telefon veya şifre hatalı.' }, { status: 401 });
  } catch (error) {
    console.error('API Error (POST /api/auth/login):', error);
    return NextResponse.json({ error: 'Server error during login' }, { status: 500 });
  }
}
