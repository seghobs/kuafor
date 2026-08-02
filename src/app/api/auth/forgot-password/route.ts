import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { sendMail } from '@/lib/mail';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: 'E-posta adresi gereklidir.' }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await db.prepare('SELECT id, name FROM users WHERE LOWER(email) = ?').get(normalizedEmail) as { id: string; name: string } | undefined;

    if (!user) {
      return NextResponse.json({ error: 'Bu e-posta adresine kayıtlı bir kullanıcı bulunamadı.' }, { status: 404 });
    }

    // Generate 6-digit code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 15 * 60 * 1000; // 15 minutes expiration

    // Save in DB
    await db.prepare('UPDATE users SET reset_code = ?, reset_code_expires = ? WHERE id = ?').run(resetCode, expires, user.id);

    // Get settings to check if SMTP is active
    const settings = await db.prepare('SELECT is_smtp_active FROM homepage_settings WHERE id = ?').get('homepage') as { is_smtp_active?: number } | undefined;
    const isSmtpActive = settings?.is_smtp_active === 1;

    let sent = false;
    let mailError: string | undefined = undefined;

    if (isSmtpActive) {
      const emailContent = `
        <div style="font-family: 'Inter', sans-serif; background-color: #0a0908; color: #fff; padding: 2rem; border-radius: 8px; border: 1px solid #d4af37; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #d4af37; font-family: 'Playfair Display', serif; border-bottom: 1px solid rgba(212,175,55,0.2); padding-bottom: 1rem; margin-top: 0;">Şifre Sıfırlama Talebi</h2>
          <p>Merhaba ${user.name},</p>
          <p>Hesabınız için şifre sıfırlama talebinde bulundunuz. Şifrenizi sıfırlamak için kullanmanız gereken 6 haneli güvenlik kodu aşağıdadır:</p>
          <div style="background-color: rgba(212,175,55,0.08); padding: 1.5rem; text-align: center; border-radius: 6px; font-size: 2rem; font-weight: 700; color: #d4af37; letter-spacing: 0.2em; border: 1px dashed rgba(212,175,55,0.3); margin: 1.5rem 0;">
            ${resetCode}
          </div>
          <p style="font-size: 0.85rem; color: #a0a0a0;">Bu kod 15 dakika boyunca geçerlidir. Talebi siz yapmadıysanız lütfen bu e-postayı dikkate almayınız.</p>
          <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.05); margin: 2rem 0;">
          <p style="font-size: 0.8rem; text-align: center; color: #707070; margin: 0;">Gold Salon & Care Experience</p>
        </div>
      `;

      const mailResult = await sendMail(normalizedEmail, 'Şifre Sıfırlama Kodu', emailContent);
      sent = mailResult.success;
      mailError = mailResult.error;
    } else {
      console.log(`[SMTP PASİF] Şifre Sıfırlama Kodu (${normalizedEmail}): ${resetCode}`);
    }

    return NextResponse.json({
      success: true,
      message: isSmtpActive 
        ? 'Şifre sıfırlama kodu kayıtlı e-posta adresinize gönderildi.' 
        : 'SMTP Modülü aktif olmadığından mail gönderilemedi. Güvenlik kodu test için sağlandı.',
      smtpActive: isSmtpActive,
      // For developer/tester convenience when SMTP is inactive
      devCode: isSmtpActive ? undefined : resetCode
    });

  } catch (error) {
    console.error('API Error (POST /api/auth/forgot-password):', error);
    return NextResponse.json({ error: 'Server error during forgot password' }, { status: 500 });
  }
}
