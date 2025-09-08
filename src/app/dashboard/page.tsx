
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import Header from '@/components/header';

export default function CustomerDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
         <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
          <Card className="w-full max-w-md mx-auto sm:mx-0 shadow-lg">
            <CardHeader>
              <CardTitle>Welcome, Customer!</CardTitle>
              <CardDescription>You are successfully logged in.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground break-words">
                Your user ID is: <span className="font-mono">{user.uid}</span>
              </p>
              <Button onClick={() => logout()} className="w-full">
                Logout
              </Button>
            </CardContent>
          </Card>
      </main>
    </div>
  );
}
