export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'customer' | 'admin';
  balance?: number;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
  category: 'HAIR' | 'BEARD' | 'CARE' | 'STYLING';
  description: string;
}

export interface Stylist {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  gradient: string; // CSS gradient string for avatar placeholder
  image?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  stylistId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00"
  status: 'PENDING' | 'APPROVED' | 'CANCELLED' | 'COMPLETED';
  notes?: string;
  createdAt: string;
  paymentMethod?: string;
  price?: number;
  isPaid?: number;
}

export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface HomepageSettings {
  id: string;
  hero_subtitle: string;
  hero_title: string;
  hero_description: string;
  hero_image_base: string;
  hero_image_floating: string;
  hero_est_year: string;
  hero_rating_label: string;
  hero_rating_desc: string;
  services_subtitle: string;
  services_title: string;
  services_description: string;
  stylists_subtitle: string;
  stylists_title: string;
  stylists_description: string;
  features_json: string; // JSON string of Feature[]
  contact_subtitle: string;
  contact_title: string;
  contact_description: string;
  contact_address: string;
  contact_phone: string;
  contact_map_title: string;
  contact_map_text: string;
  contact_map_url: string;
  site_logo_title: string;
  site_logo_image: string;
  hours_weekdays: string;
  hours_saturday: string;
  hours_sunday: string;
  is_wallet_active?: number;
  is_chat_active?: number;
  is_rating_active?: number;
  is_booking_active?: number;
  is_holiday_active?: number;
  is_sitemap_active?: number;
  smtp_host?: string;
  smtp_port?: number;
  smtp_user?: string;
  smtp_pass?: string;
  smtp_from?: string;
  is_smtp_active?: number;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  isRead: number;
}

