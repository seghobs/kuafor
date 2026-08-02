import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { sendMail } from '@/lib/mail';

export async function POST(req: Request) {
  try {
    const { subject, content } = await req.json();

    if (!subject || !content) {
      return NextResponse.json({ error: 'Konu ve içerik alanları zorunludur.' }, { status: 400 });
    }

    // Get all customer users from the DB
    const users = await db.prepare('SELECT email, name FROM users WHERE role = "customer"').all() as { email: string; name: string }[];

    // Check if SMTP is active
    const settings = await db.prepare('SELECT is_smtp_active FROM homepage_settings WHERE id = ?').get('homepage') as { is_smtp_active?: number } | undefined;
    const isSmtpActive = settings?.is_smtp_active === 1;

    if (!isSmtpActive) {
      return NextResponse.json({ error: 'SMTP Modülü aktif değil. E-posta gönderilemedi.' }, { status: 400 });
    }

    let successCount = 0;
    let failedCount = 0;

    for (const user of users) {
      // Personalize the template slightly (replace {ad} or {name} with customer's name)
      const personalizedContent = content
        .replace(/{ad}/g, user.name)
        .replace(/{name}/g, user.name);
      
      const res = await sendMail(user.email, subject, personalizedContent);
      if (res.success) {
        successCount++;
      } else {
        failedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Kampanya e-postaları gönderildi. Toplam Başarılı: ${successCount}, Başarısız: ${failedCount}`
    });

  } catch (error) {
    console.error('API Error (POST /api/admin/campaign-mail):', error);
    return NextResponse.json({ error: 'Server error during campaign email dispatch' }, { status: 500 });
  }
}
