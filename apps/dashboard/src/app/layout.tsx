import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Klarity Dashboard',
  description: 'Manage your privacy across all services',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
