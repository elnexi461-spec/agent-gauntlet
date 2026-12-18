import './globals.css';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agent Gauntlet - does your AI fall for web tricks?',
  description: 'A free, open-source test that checks whether AI browsing assistants get fooled by sneaky web pages.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
