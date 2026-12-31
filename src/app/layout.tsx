import type { Metadata, Viewport } from 'next';
import { Roboto_Condensed } from 'next/font/google';
import { LiveObserver } from '@/components/LiveObserver';
import { PaletteSwitcher } from '@/components/palette/PaletteSwitcher';
import { PALETTE_BOOT_SCRIPT } from '@/components/palette/palettes';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { site } from '@/content/site';
import './globals.css';

const condensed = Roboto_Condensed({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-condensed',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} · ${site.title}`,
    template: `%s · ${site.name}`,
  },
  description: site.bio,
  openGraph: {
    type: 'website',
    siteName: site.brand,
    title: site.name,
    description: site.headline,
  },
};

export const viewport: Viewport = {
  themeColor: '#f5f3eb',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={condensed.variable} suppressHydrationWarning>
      <head>
        {/* applies a palette saved with the palette tool before first paint */}
        <script dangerouslySetInnerHTML={{ __html: PALETTE_BOOT_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <LiveObserver />
        <PaletteSwitcher />
      </body>
    </html>
  );
}
