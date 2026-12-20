import type { Metadata } from 'next';
import { siteConfig } from '@/lib/config';
import './globals.css';
import './themes.css';

const config = siteConfig();

export const metadata: Metadata = {
  title: { default: config.name, template: `%s | ${config.name}` },
  description: config.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body>{children}</body>
    </html>
  );
}
