import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SessionProvider } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title:       'Voice Life-Logger',
  description: 'Speak your day. Log it automatically.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
