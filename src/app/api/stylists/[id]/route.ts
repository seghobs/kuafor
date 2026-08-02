import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, specialty, rating, gradient, image } = body;

    // Verify if stylist exists
    const stylist = await db.prepare('SELECT * FROM stylists WHERE id = ?').get(id);
    if (!stylist) {
      return NextResponse.json({ error: 'Stylist not found' }, { status: 404 });
    }

    await db.prepare(`
      UPDATE stylists
      SET name = ?, specialty = ?, rating = ?, gradient = ?, image = ?
      WHERE id = ?
    `).run(name, specialty, parseFloat(rating), gradient, image, id);

    const updatedStylist = await db.prepare('SELECT * FROM stylists WHERE id = ?').get(id);

    return NextResponse.json({ success: true, stylist: updatedStylist });
  } catch (error) {
    console.error('API Error (PATCH /api/stylists/[id]):', error);
    return NextResponse.json({ error: 'Failed to update stylist' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if stylist exists
    const stylist = await db.prepare('SELECT * FROM stylists WHERE id = ?').get(id);
    if (!stylist) {
      return NextResponse.json({ error: 'Stylist not found' }, { status: 404 });
    }

    // Check if there are appointments referencing this stylist
    const appointmentsCount = await db.prepare('SELECT COUNT(*) as count FROM appointments WHERE stylistId = ? AND status != ?').get(id, 'CANCELLED') as { count: number };
    
    if (appointmentsCount && appointmentsCount.count > 0) {
      return NextResponse.json({
        error: 'Bu ekip üyesine ait aktif veya bekleyen randevular bulunmaktadır. Silmeden önce bu randevuları iptal etmelisiniz.'
      }, { status: 400 });
    }

    await db.prepare('DELETE FROM stylists WHERE id = ?').run(id);

    return NextResponse.json({ success: true, message: 'Stylist deleted successfully' });
  } catch (error) {
    console.error('API Error (DELETE /api/stylists/[id]):', error);
    return NextResponse.json({ error: 'Failed to delete stylist' }, { status: 500 });
  }
}
