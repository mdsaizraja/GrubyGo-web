import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { cn } from '@/lib/utils';
import { CartProvider } from '@/context/cart-context';
import { FloatingCart } from '@/components/floating-cart';

export const metadata: Metadata = {
  title: 'GrubyGo',
  description: 'Your daily essentials, delivered.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <CartProvider>
          <div className="flex min-h-dvh flex-col">
            <Header />
            <div className="relative flex flex-1 flex-col">
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <FloatingCart />
          </div>
          <Toaster />
        </CartProvider>
      </body>
    </html>
  );
}
