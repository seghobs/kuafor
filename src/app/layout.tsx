import type { Metadata } from "next";
import { AppProvider } from "@/context/AppContext";
import LiveChatWidget from "@/components/LiveChatWidget";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kuaför Değişim | Premium Barber & Saç Tasarım",
  description: "Lüks saç kesimi, sakal tasarımı ve özel bakım hizmetleri için online randevu alın.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full">
      <body style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <AppProvider>
          {children}
          <LiveChatWidget />
        </AppProvider>
      </body>
    </html>
  );
}
