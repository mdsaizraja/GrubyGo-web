import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import SplashScreenProvider from '@/components/splash-screen-provider';
import Header from '@/components/header';
import Footer from '@/components/footer';

export const metadata: Metadata = {
  title: 'GrubyGo - Your Ultimate Delivery Partner',
  description: 'Fast, reliable, and convenient delivery services.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased flex flex-col')}>
        <SplashScreenProvider>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </SplashScreenProvider>
        <Toaster />
      </body>
    </html>
  );
}
