import type { Metadata } from 'next';
import '@nas-planetek/components/style.css';
import './globals.css';
import { gameText } from './gameText';
import { themeInitScript } from './themeScript';

export const metadata: Metadata = {
  title: gameText.metadata.title,
  description: gameText.metadata.description,
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="sl" suppressHydrationWarning>
      <head>
        <link crossOrigin="anonymous" href="https://tiles.openfreemap.org" rel="preconnect" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
