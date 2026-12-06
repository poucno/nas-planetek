import type { Metadata } from 'next';
import '@nas-planetek/components/style.css';
import './globals.css';
import { gameText } from './gameText';

export const metadata: Metadata = {
  title: gameText.metadata.title,
  description: gameText.metadata.description,
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="sl">
      <body>{children}</body>
    </html>
  );
}
