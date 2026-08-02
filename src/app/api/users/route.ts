import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const users = await db.prepare('SELECT id, name, email, phone, role, balance FROM users').all();
    return NextResponse.json(users);
  } catch (error) {
    console.error('API Error (GET /api/users):', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { action, userId, amount, balance } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (action === 'load_balance') {
      if (typeof amount !== 'number' || amount <= 0) {
        return NextResponse.json({ error: 'Geçersiz yükleme tutarı.' }, { status: 400 });
      }

      await db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(amount, userId);
      const updatedUser = await db.prepare('SELECT id, name, email, phone, role, balance FROM users WHERE id = ?').get(userId);
      return NextResponse.json({ success: true, user: updatedUser });
    }

    if (action === 'withdraw_balance') {
      if (typeof amount !== 'number' || amount <= 0) {
        return NextResponse.json({ error: 'Geçersiz çekme tutarı.' }, { status: 400 });
      }

      const user = await db.prepare('SELECT balance FROM users WHERE id = ?').get(userId) as { balance: number } | undefined;
      if (!user) {
        return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 400 });
      }

      if (user.balance < amount) {
        return NextResponse.json({ error: 'Cüzdan bakiyeniz yetersizdir.' }, { status: 400 });
      }

      await db.prepare('UPDATE users SET balance = balance - ? WHERE id = ?').run(amount, userId);
      const updatedUser = await db.prepare('SELECT id, name, email, phone, role, balance FROM users WHERE id = ?').get(userId);
      return NextResponse.json({ success: true, user: updatedUser });
    }

    if (action === 'update_balance') {
      if (typeof balance !== 'number' || balance < 0) {
        return NextResponse.json({ error: 'Geçersiz bakiye değeri.' }, { status: 400 });
      }

      await db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(balance, userId);
      const updatedUser = await db.prepare('SELECT id, name, email, phone, role, balance FROM users WHERE id = ?').get(userId);
      return NextResponse.json({ success: true, user: updatedUser });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('API Error (POST /api/users):', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
