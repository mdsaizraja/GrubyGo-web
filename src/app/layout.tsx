
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { AuthProvider } from '@/contexts/auth-context';
import SplashScreenProvider from '@/components/splash-screen-provider';
import { LocationProvider } from '@/contexts/location-context';
import { CartProvider } from '@/contexts/cart-context';
import FloatingCartButton from '@/components/floating-cart-button';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'GrubyGo - Hyperlocal Delivery',
  description: 'Your one-stop shop for food, groceries, and more, delivered fast.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased', inter.variable)}>
        <AuthProvider>
          <LocationProvider>
            <CartProvider>
              <SplashScreenProvider>{children}</SplashScreenProvider>
              <FloatingCartButton />
            </CartProvider>
          </LocationProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
