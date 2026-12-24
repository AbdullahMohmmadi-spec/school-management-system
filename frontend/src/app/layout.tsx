import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'School Management System',
  description: 'Secure school management platform',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ps" dir="rtl" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
