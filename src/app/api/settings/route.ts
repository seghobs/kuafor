import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const settings = await db.prepare('SELECT * FROM homepage_settings WHERE id = ?').get('homepage');
    if (!settings) {
      return NextResponse.json({ error: 'Settings not found' }, { status: 404 });
    }
    return NextResponse.json(settings);
  } catch (error) {
    console.error('API Error (GET /api/settings):', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    
    // Validate if settings exists
    const existing = await db.prepare('SELECT id FROM homepage_settings WHERE id = ?').get('homepage');
    
    if (!existing) {
      return NextResponse.json({ error: 'Settings row not initialized' }, { status: 404 });
    }

    const fields = [
      'hero_subtitle', 'hero_title', 'hero_description', 'hero_image_base', 'hero_image_floating',
      'hero_est_year', 'hero_rating_label', 'hero_rating_desc',
      'services_subtitle', 'services_title', 'services_description',
      'stylists_subtitle', 'stylists_title', 'stylists_description',
      'features_json',
      'contact_subtitle', 'contact_title', 'contact_description', 'contact_address', 'contact_phone',
      'contact_map_title', 'contact_map_text', 'contact_map_url',
      'site_logo_title', 'site_logo_image',
      'hours_weekdays', 'hours_saturday', 'hours_sunday', 'is_wallet_active', 'is_chat_active', 'is_rating_active', 'is_booking_active', 'is_holiday_active', 'is_sitemap_active', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'smtp_from', 'is_smtp_active'
    ];

    const updates: string[] = [];
    const values: any[] = [];

    for (const field of fields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(body[field]);
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: true, message: 'No fields to update' });
    }

    // Add id for the WHERE clause
    values.push('homepage');

    const query = `UPDATE homepage_settings SET ${updates.join(', ')} WHERE id = ?`;
    await db.prepare(query).run(...values);

    // Fetch the updated settings
    const updatedSettings = await db.prepare('SELECT * FROM homepage_settings WHERE id = ?').get('homepage');

    return NextResponse.json({ success: true, settings: updatedSettings });
  } catch (error) {
    console.error('API Error (PUT /api/settings):', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
