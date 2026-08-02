import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { email, code, newPassword } = await req.json();
    if (!email || !code || !newPassword) {
      return NextResponse.json({ error: 'Lütfen tüm alanları doldurun.' }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await db.prepare('SELECT id, reset_code, reset_code_expires FROM users WHERE LOWER(email) = ?').get(normalizedEmail) as { id: string; reset_code: string | null; reset_code_expires: number | null } | undefined;

    if (!user) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı.' }, { status: 404 });
    }

    if (!user.reset_code || user.reset_code !== code.trim()) {
      return NextResponse.json({ error: 'Geçersiz güvenlik kodu.' }, { status: 400 });
    }

    if (!user.reset_code_expires || user.reset_code_expires < Date.now()) {
      return NextResponse.json({ error: 'Güvenlik kodunun süresi dolmuş.' }, { status: 400 });
    }

    // Update password and clear reset code fields
    await db.prepare('UPDATE users SET password = ?, reset_code = NULL, reset_code_expires = NULL WHERE id = ?').run(newPassword, user.id);

    return NextResponse.json({
      success: true,
      message: 'Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz.'
    });

  } catch (error) {
    console.error('API Error (POST /api/auth/reset-password):', error);
    return NextResponse.json({ error: 'Server error during reset password' }, { status: 500 });
  }
}
