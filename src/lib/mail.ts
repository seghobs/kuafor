import nodemailer from 'nodemailer';
import db from './db';

interface MailSettings {
  smtp_host?: string;
  smtp_port?: number;
  smtp_user?: string;
  smtp_pass?: string;
  smtp_from?: string;
  is_smtp_active?: number;
}

export async function sendMail(to: string, subject: string, html: string): Promise<{ success: boolean; error?: string }> {
  try {
    const settings = await db.prepare('SELECT smtp_host, smtp_port, smtp_user, smtp_pass, smtp_from, is_smtp_active FROM homepage_settings WHERE id = ?').get('homepage') as MailSettings | undefined;

    if (!settings || settings.is_smtp_active !== 1) {
      console.warn('Mail sending requested but SMTP is not active.');
      return { success: false, error: 'SMTP is not active' };
    }

    const host = settings.smtp_host || '';
    const port = Number(settings.smtp_port) || 587;
    const user = settings.smtp_user || '';
    const pass = settings.smtp_pass || '';
    const from = settings.smtp_from || `"Gold Salon" <${user}>`;

    if (!host || !user || !pass) {
      console.warn('SMTP configuration is missing host, user, or password.');
      return { success: false, error: 'SMTP configuration is incomplete' };
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for other ports
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false // do not fail on invalid certificates
      }
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    console.log('Message sent successfully: %s', info.messageId);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to send mail:', error);
    return { success: false, error: error.message || String(error) };
  }
}
