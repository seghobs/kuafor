import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { name, email, phone, password, role } = await req.json();
    if (!name || !email || !phone || !password) {
      return NextResponse.json({ error: 'Lütfen tüm alanları doldurun.' }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedPhone = phone.trim();

    // Check if email already exists
    const existingEmail = await db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(normalizedEmail);
    if (existingEmail) {
      return NextResponse.json({ success: false, error: 'Bu e-posta adresi zaten kullanımda.' }, { status: 400 });
    }

    // Check if phone already exists
    const existingPhone = await db.prepare('SELECT id FROM users WHERE TRIM(phone) = ?').get(normalizedPhone);
    if (existingPhone) {
      return NextResponse.json({ success: false, error: 'Bu telefon numarası zaten kullanımda.' }, { status: 400 });
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password: password,
      role: role || 'customer'
    };

    await db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(newUser.id, newUser.name, newUser.email, newUser.phone, newUser.password, newUser.role);

    const { password: _, ...userWithoutPassword } = newUser;
    return NextResponse.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('API Error (POST /api/auth/signup):', error);
    return NextResponse.json({ error: 'Server error during signup' }, { status: 500 });
  }
}
