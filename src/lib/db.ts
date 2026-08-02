import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data.db');
const sqliteDb = new sqlite3.Database(dbPath);

const db = {
  prepare(sql: string) {
    return {
      all(...params: any[]): Promise<any[]> {
        return new Promise((resolve, reject) => {
          sqliteDb.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
          });
        });
      },
      get(...params: any[]): Promise<any> {
        return new Promise((resolve, reject) => {
          sqliteDb.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
          });
        });
      },
      run(...params: any[]): Promise<{ lastID: any; changes: number }> {
        return new Promise((resolve, reject) => {
          sqliteDb.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve({ lastID: this.lastID, changes: this.changes });
          });
        });
      }
    };
  },
  exec(sql: string): Promise<void> {
    return new Promise((resolve, reject) => {
      sqliteDb.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
};

// Initialize DB schema
export async function initDb() {
  // Create tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('customer', 'admin')) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      duration INTEGER NOT NULL,
      category TEXT CHECK(category IN ('HAIR', 'BEARD', 'CARE', 'STYLING')) NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stylists (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      rating REAL NOT NULL,
      gradient TEXT NOT NULL,
      image TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      customerName TEXT NOT NULL,
      customerPhone TEXT NOT NULL,
      serviceId TEXT NOT NULL,
      stylistId TEXT NOT NULL,
      date TEXT NOT NULL,
      timeSlot TEXT NOT NULL,
      status TEXT CHECK(status IN ('PENDING', 'APPROVED', 'CANCELLED', 'COMPLETED')) NOT NULL,
      notes TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS homepage_settings (
      id TEXT PRIMARY KEY,
      hero_subtitle TEXT,
      hero_title TEXT,
      hero_description TEXT,
      hero_image_base TEXT,
      hero_image_floating TEXT,
      hero_est_year TEXT,
      hero_rating_label TEXT,
      hero_rating_desc TEXT,
      services_subtitle TEXT,
      services_title TEXT,
      services_description TEXT,
      stylists_subtitle TEXT,
      stylists_title TEXT,
      stylists_description TEXT,
      features_json TEXT,
      contact_subtitle TEXT,
      contact_title TEXT,
      contact_description TEXT,
      contact_address TEXT,
      contact_phone TEXT,
      contact_map_title TEXT,
      contact_map_text TEXT,
      contact_map_url TEXT,
      site_logo_title TEXT DEFAULT 'GOLD SALON',
      site_logo_image TEXT DEFAULT '',
      hours_weekdays TEXT DEFAULT '09:00 - 21:00',
      hours_saturday TEXT DEFAULT '09:00 - 20:00',
      hours_sunday TEXT DEFAULT '10:00 - 18:00'
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      senderId TEXT NOT NULL,
      receiverId TEXT NOT NULL,
      text TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      isRead INTEGER DEFAULT 0
    );
  `);

  // Run migrations
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN site_logo_title TEXT DEFAULT 'GOLD SALON'").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN site_logo_image TEXT DEFAULT ''").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE stylists ADD COLUMN image TEXT DEFAULT ''").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN hours_weekdays TEXT DEFAULT '09:00 - 21:00'").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN hours_saturday TEXT DEFAULT '09:00 - 20:00'").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN hours_sunday TEXT DEFAULT '10:00 - 18:00'").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN is_wallet_active INTEGER DEFAULT 1").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN is_chat_active INTEGER DEFAULT 1").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN is_rating_active INTEGER DEFAULT 1").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN is_booking_active INTEGER DEFAULT 1").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN is_holiday_active INTEGER DEFAULT 0").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN is_sitemap_active INTEGER DEFAULT 1").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN smtp_host TEXT DEFAULT ''").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN smtp_port INTEGER DEFAULT 587").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN smtp_user TEXT DEFAULT ''").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN smtp_pass TEXT DEFAULT ''").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN smtp_from TEXT DEFAULT ''").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE homepage_settings ADD COLUMN is_smtp_active INTEGER DEFAULT 0").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE users ADD COLUMN reset_code TEXT DEFAULT NULL").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE users ADD COLUMN reset_code_expires INTEGER DEFAULT NULL").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE users ADD COLUMN balance REAL DEFAULT 0.0").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE appointments ADD COLUMN paymentMethod TEXT DEFAULT 'Nakit'").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE appointments ADD COLUMN price INTEGER DEFAULT 0").run();
  } catch (e) {}
  try {
    await db.prepare("ALTER TABLE appointments ADD COLUMN isPaid INTEGER DEFAULT 0").run();
  } catch (e) {}

  try {
    const tableInfo = await db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='appointments'").get() as { sql: string } | undefined;
    if (tableInfo && !tableInfo.sql.includes('COMPLETED')) {
      await db.exec(`
        PRAGMA foreign_keys=OFF;
        CREATE TABLE appointments_dg_tmp (
          id TEXT PRIMARY KEY,
          userId TEXT NOT NULL,
          customerName TEXT NOT NULL,
          customerPhone TEXT NOT NULL,
          serviceId TEXT NOT NULL,
          stylistId TEXT NOT NULL,
          date TEXT NOT NULL,
          timeSlot TEXT NOT NULL,
          status TEXT CHECK(status IN ('PENDING', 'APPROVED', 'CANCELLED', 'COMPLETED')) NOT NULL,
          notes TEXT,
          createdAt TEXT NOT NULL,
          paymentMethod TEXT DEFAULT 'Nakit',
          price INTEGER DEFAULT 0,
          isPaid INTEGER DEFAULT 0
        );
        INSERT INTO appointments_dg_tmp(id, userId, customerName, customerPhone, serviceId, stylistId, date, timeSlot, status, notes, createdAt, paymentMethod, price, isPaid)
        SELECT id, userId, customerName, customerPhone, serviceId, stylistId, date, timeSlot, status, notes, createdAt, paymentMethod, price, isPaid FROM appointments;
        DROP TABLE appointments;
        ALTER TABLE appointments_dg_tmp RENAME TO appointments;
        PRAGMA foreign_keys=ON;
      `);
    }
  } catch (e) {}

  // Seed default services if empty
  const serviceCount = await db.prepare('SELECT COUNT(*) as count FROM services').get() as { count: number };
  if (serviceCount.count === 0) {
    const defaultServices = [
      { id: 's1', name: 'Saç Kesimi & Yıkama', price: 400, duration: 40, category: 'HAIR', description: 'Kişiye özel saç kesimi, yıkama ve stil danışmanlığı.' },
      { id: 's2', name: 'Sakal Tasarımı & Bakım', price: 250, duration: 25, category: 'BEARD', description: 'Ustura ile sakal hattı belirleme, tıraş ve sakal yağı bakımı.' },
      { id: 's3', name: 'Premium Kombin (Saç & Sakal)', price: 550, duration: 60, category: 'HAIR', description: 'Saç kesimi, sakal tıraşı, yıkama ve özel maske uygulaması.' },
      { id: 's4', name: 'Cilt Bakımı & Maske', price: 300, duration: 30, category: 'CARE', description: 'Gözenek temizleme, siyah nokta maskesi ve nemlendirici masaj.' },
      { id: 's5', name: 'Saç Boyama (Premium)', price: 800, duration: 90, category: 'STYLING', description: 'Profesyonel saç boyama ve renk tonlama işlemleri.' },
      { id: 's6', name: 'Keratin Bakımı & Fön', price: 600, duration: 45, category: 'CARE', description: 'Saçları güçlendiren keratin yüklemesi ve fön uygulaması.' }
    ];

    for (const s of defaultServices) {
      await db.prepare(`
        INSERT INTO services (id, name, price, duration, category, description)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(s.id, s.name, s.price, s.duration, s.category, s.description);
    }
  }

  // Seed default stylists if empty
  const stylistCount = await db.prepare('SELECT COUNT(*) as count FROM stylists').get() as { count: number };
  if (stylistCount.count === 0) {
    const defaultStylists = [
      { id: 'st1', name: 'Ahmet Yılmaz', specialty: 'Klasik Kesim & Sakal Tasarımı', rating: 4.9, gradient: 'linear-gradient(135deg, #1f2937, #d4af37)' },
      { id: 'st2', name: 'Can Demir', specialty: 'Modern Kesim & Saç Boyama', rating: 4.8, gradient: 'linear-gradient(135deg, #111827, #c5a059)' },
      { id: 'st3', name: 'Emre Kaya', specialty: 'Premium Cilt & Saç Bakımı', rating: 4.9, gradient: 'linear-gradient(135deg, #374151, #8c6d23)' }
    ];

    for (const st of defaultStylists) {
      await db.prepare(`
        INSERT INTO stylists (id, name, specialty, rating, gradient)
        VALUES (?, ?, ?, ?, ?)
      `).run(st.id, st.name, st.specialty, st.rating, st.gradient);
    }
  }

  // Seed default users if empty
  const userCount = await db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    const defaultAdmin = {
      id: 'u-admin',
      name: 'Kadir Yılmaz (Yönetici)',
      email: 'admin@gold.com',
      phone: '05555555555',
      password: 'admin',
      role: 'admin'
    };

    const defaultUser = {
      id: 'u-demo',
      name: 'Mert Aksoy',
      email: 'mert@example.com',
      phone: '05321234567',
      password: 'user123',
      role: 'customer'
    };

    await db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(defaultAdmin.id, defaultAdmin.name, defaultAdmin.email, defaultAdmin.phone, defaultAdmin.password, defaultAdmin.role);

    await db.prepare(`
      INSERT INTO users (id, name, email, phone, password, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(defaultUser.id, defaultUser.name, defaultUser.email, defaultUser.phone, defaultUser.password, defaultUser.role);
  }

  // Seed default settings if empty
  const settingsCount = await db.prepare('SELECT COUNT(*) as count FROM homepage_settings').get() as { count: number };
  if (settingsCount.count === 0) {
    const defaultFeatures = [
      { id: 'f1', title: 'Hijyen & Güven', description: 'Kullandığımız tüm aletler her tıraştan sonra UV sterilizasyon cihazlarında sterilize edilmektedir.', icon: 'Shield' },
      { id: 'f2', title: 'Kaliteli Malzeme', description: 'Dünyaca ünlü markaların saç ve sakal bakım şampuanlarını, toniklerini ve waxlarını kullanıyoruz.', icon: 'Award' },
      { id: 'f3', title: 'Müşteri Memnuniyeti', description: 'Siz salondan %100 mutlu ve yenilenmiş ayrılana kadar işimizi aşkla yapıyoruz.', icon: 'Heart' }
    ];

    await db.prepare(`
      INSERT INTO homepage_settings (
        id, hero_subtitle, hero_title, hero_description, hero_image_base, hero_image_floating,
        hero_est_year, hero_rating_label, hero_rating_desc,
        services_subtitle, services_title, services_description,
        stylists_subtitle, stylists_title, stylists_description,
        features_json,
        contact_subtitle, contact_title, contact_description, contact_address, contact_phone,
        contact_map_title, contact_map_text, contact_map_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'homepage',
      'Kişiselleştirilmiş Lüks Deneyimi',
      'Tarzınızı Yeniden Tanımlayın.',
      'Modern teknikler ve klasik ustalıkla harmanlanmış saç tasarımı, sakal tasarımı ve özel bakım seanslarıyla kendinize hak ettiğiniz lüksü hediye edin.',
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=500&q=80',
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=400&q=80',
      'EST. 2018',
      '4.9/5 Müşteri Puanı',
      '1000\'den fazla mutlu müşteri ve kusursuz geri bildirim.',
      'Hizmet Skalamız',
      'Sizin İçin Seçtiklerimiz',
      'Tüm işlemlerimizde dünya standartlarında lüks bakım ürünleri ve profesyonel ekipmanlar kullanılmaktadır.',
      'Ustalarımız',
      'Saç Tasarım Uzmanlarımız',
      'Her biri kendi alanında uzman, tarzınızı en iyi şekilde analiz edip uygulayan stilistlerimizle tanışın.',
      JSON.stringify(defaultFeatures),
      'Bizi Bulun',
      'İletişim & Konum',
      'İstanbul Beşiktaş\'ın en gözde yerinde bulunan salonumuza kolayca ulaşabilirsiniz. Araçlarınız için otopark hizmetimiz mevcuttur.',
      'Nispetiye Cad. No: 42, Beşiktaş, İstanbul',
      '+90 (212) 555 55 55',
      'Harita Görünümü',
      'Beşiktaş, Nispetiye Caddesi üzerinde merkezi konumda.',
      'https://maps.google.com'
    );
  }
}

// Call initDb immediately to ensure tables and seeding are complete
initDb().catch((err) => {
  console.error('Database initialization failed:', err);
});

export default db;
