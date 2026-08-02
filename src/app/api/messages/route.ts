import { NextResponse } from 'next/server';
import db from '@/lib/db';
import crypto from 'crypto';

export async function GET() {
  try {
    const messages = await db.prepare('SELECT * FROM messages ORDER BY timestamp ASC').all();
    return NextResponse.json(messages);
  } catch (error) {
    console.error('API Error (GET /api/messages):', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { senderId, receiverId, text } = body;

    if (!senderId || !receiverId || !text) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = `msg-${crypto.randomUUID().substring(0, 8)}`;
    const timestamp = new Date().toISOString();

    await db.prepare(`
      INSERT INTO messages (id, senderId, receiverId, text, timestamp, isRead)
      VALUES (?, ?, ?, ?, ?, 0)
    `).run(id, senderId, receiverId, text.trim(), timestamp);

    const newMessage = await db.prepare('SELECT * FROM messages WHERE id = ?').get(id);

    return NextResponse.json({ success: true, message: newMessage });
  } catch (error) {
    console.error('API Error (POST /api/messages):', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { senderId, receiverId } = body;

    if (!senderId || !receiverId) {
      return NextResponse.json({ error: 'Missing senderId or receiverId' }, { status: 400 });
    }

    await db.prepare(`
      UPDATE messages
      SET isRead = 1
      WHERE senderId = ? AND receiverId = ? AND isRead = 0
    `).run(senderId, receiverId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API Error (PATCH /api/messages):', error);
    return NextResponse.json({ error: 'Failed to mark messages as read' }, { status: 500 });
  }
}
