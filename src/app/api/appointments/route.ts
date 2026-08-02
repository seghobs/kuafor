import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const appointments = await db.prepare('SELECT * FROM appointments ORDER BY createdAt DESC').all();
    return NextResponse.json(appointments);
  } catch (error) {
    console.error('API Error (GET /api/appointments):', error);
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { userId, customerName, customerPhone, serviceId, stylistId, date, timeSlot, notes, paymentMethod } = data;

    if (!customerName || !customerPhone || !serviceId || !stylistId || !date || !timeSlot) {
      return NextResponse.json({ error: 'Lütfen tüm zorunlu alanları doldurun.' }, { status: 400 });
    }

    const service = await db.prepare('SELECT price FROM services WHERE id = ?').get(serviceId) as { price: number } | undefined;
    if (!service) {
      return NextResponse.json({ error: 'Hizmet bulunamadı.' }, { status: 400 });
    }
    const servicePrice = service.price;

    if (paymentMethod === 'Cüzdan') {
      if (!userId || userId === 'guest') {
        return NextResponse.json({ error: 'Cüzdan ile ödeme yapmak için üye girişi yapmalısınız.' }, { status: 400 });
      }
      const user = await db.prepare('SELECT balance FROM users WHERE id = ?').get(userId) as { balance: number } | undefined;
      if (!user) {
        return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 400 });
      }
      if (user.balance < servicePrice) {
        return NextResponse.json({ error: 'Cüzdan bakiyeniz yetersizdir. Lütfen bakiye yükleyin.' }, { status: 400 });
      }
    }

    const newAppointment = {
      id: `app-${Date.now()}`,
      userId: userId || 'guest',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      serviceId,
      stylistId,
      date,
      timeSlot,
      status: 'PENDING',
      notes: notes || '',
      createdAt: new Date().toISOString(),
      paymentMethod: paymentMethod || 'Nakit',
      price: servicePrice
    };

    await db.prepare(`
      INSERT INTO appointments (id, userId, customerName, customerPhone, serviceId, stylistId, date, timeSlot, status, notes, createdAt, paymentMethod, price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      newAppointment.id,
      newAppointment.userId,
      newAppointment.customerName,
      newAppointment.customerPhone,
      newAppointment.serviceId,
      newAppointment.stylistId,
      newAppointment.date,
      newAppointment.timeSlot,
      newAppointment.status,
      newAppointment.notes,
      newAppointment.createdAt,
      newAppointment.paymentMethod,
      newAppointment.price
    );

    return NextResponse.json({ success: true, appointment: newAppointment });
  } catch (error) {
    console.error('API Error (POST /api/appointments):', error);
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 });
  }
}
