import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, userId } = body;

    if (userId) {
      await db.prepare('UPDATE appointments SET userId = ? WHERE id = ?').run(userId, id);
    } else if (status) {
      const app = await db.prepare('SELECT * FROM appointments WHERE id = ?').get(id) as any;
      const admin = await db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get() as { id: string } | undefined;
      const adminId = admin ? admin.id : 'u-admin';

      if (app) {
        const willBePaid = (status === 'APPROVED' || status === 'COMPLETED');

        if (willBePaid) {
          if (app.isPaid === 0) {
            if (app.userId !== 'guest') {
              await db.prepare('UPDATE users SET balance = balance - ? WHERE id = ?').run(app.price, app.userId);
              if (app.paymentMethod === 'Nakit') {
                const taggedNotes = (app.notes ? app.notes + ' ' : '') + '[Orijinal: Nakit]';
                await db.prepare("UPDATE appointments SET paymentMethod = 'Cüzdan', notes = ?, isPaid = 1 WHERE id = ?").run(taggedNotes, id);
              } else {
                await db.prepare("UPDATE appointments SET isPaid = 1 WHERE id = ?").run(id);
              }
            } else {
              await db.prepare("UPDATE appointments SET isPaid = 1 WHERE id = ?").run(id);
            }
            await db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(app.price, adminId);
          }
        } 
        else {
          if (app.isPaid === 1) {
            if (app.userId !== 'guest') {
              const isOriginalNakit = (app.notes && app.notes.includes('[Orijinal: Nakit]'));
              await db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(app.price, app.userId);
              if (isOriginalNakit) {
                const cleanNotes = app.notes.replace('[Orijinal: Nakit]', '').trim();
                await db.prepare("UPDATE appointments SET paymentMethod = 'Nakit', notes = ?, isPaid = 0 WHERE id = ?").run(cleanNotes, id);
              } else {
                await db.prepare("UPDATE appointments SET isPaid = 0 WHERE id = ?").run(id);
              }
            } else {
              await db.prepare("UPDATE appointments SET isPaid = 0 WHERE id = ?").run(id);
            }
            await db.prepare('UPDATE users SET balance = balance - ? WHERE id = ?').run(app.price, adminId);
          }
        }
      }
      await db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
    } else {
      return NextResponse.json({ error: 'Missing userId or status' }, { status: 400 });
    }

    const updated = await db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
    return NextResponse.json({ success: true, appointment: updated });
  } catch (error) {
    console.error('API Error (PATCH /api/appointments/[id]):', error);
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 });
  }
}
