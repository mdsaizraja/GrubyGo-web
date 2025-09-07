import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { AuthProvider } from '@/contexts/auth-context';
import SplashScreenProvider from '@/components/splash-screen-provider';

export const metadata: Metadata = {
  title: 'GrubyGo - Login',
  description: 'Login to GrubyGo',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased')}>
        <AuthProvider>
          <SplashScreenProvider>{children}</SplashScreenProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
