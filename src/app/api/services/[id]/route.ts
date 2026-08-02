import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, price, duration, category, description } = body;

    // Verify if service exists
    const service = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    await db.prepare(`
      UPDATE services
      SET name = ?, price = ?, duration = ?, category = ?, description = ?
      WHERE id = ?
    `).run(name, price, duration, category, description, id);

    const updatedService = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);

    return NextResponse.json({ success: true, service: updatedService });
  } catch (error) {
    console.error('API Error (PATCH /api/services/[id]):', error);
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if service exists
    const service = await db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    // Check if there are appointments referencing this service
    const appointmentsCount = await db.prepare('SELECT COUNT(*) as count FROM appointments WHERE serviceId = ? AND status != ?').get(id, 'CANCELLED') as { count: number };
    
    if (appointmentsCount && appointmentsCount.count > 0) {
      return NextResponse.json({
        error: 'Bu hizmete ait aktif veya bekleyen randevular bulunmaktadır. Silmeden önce bu randevuları iptal etmelisiniz.'
      }, { status: 400 });
    }

    await db.prepare('DELETE FROM services WHERE id = ?').run(id);

    return NextResponse.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    console.error('API Error (DELETE /api/services/[id]):', error);
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
  }
}
