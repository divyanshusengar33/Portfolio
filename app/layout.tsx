import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Divyanshu Sengar — AI / ML Developer',
  description: 'Portfolio of Divyanshu Sengar — building intelligent systems through AI, machine learning and software engineering.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
