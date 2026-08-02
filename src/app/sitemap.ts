import { MetadataRoute } from 'next';
import db from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://kuafor-degisim.com';

  try {
    const settings = await db.prepare('SELECT is_sitemap_active FROM homepage_settings WHERE id = ?').get('homepage') as { is_sitemap_active?: number } | undefined;
    
    // If sitemap module is disabled, return empty sitemap (no pages indexed)
    if (settings && settings.is_sitemap_active === 0) {
      return [];
    }
  } catch (error) {
    console.error('Sitemap DB read failed:', error);
  }

  // Notice: We NEVER check is_holiday_active here.
  // Holiday mode should never hide or remove routes from the search engine index!
  return [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/booking`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/dashboard`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}
