
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function DeliveryPartnerDashboardPage() {
  const { user, userType, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/delivery-partner/login');
      } else if (userType && userType !== 'delivery-partner') {
        router.push(`/${userType}/dashboard`);
      }
    }
  }, [user, userType, loading, router]);

  if (loading || !user || userType !== 'delivery-partner') {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle>Welcome, Delivery Partner!</CardTitle>
          <CardDescription>You are successfully logged in.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <p className="text-sm text-muted-foreground">
            Your email is: <span className="font-mono">{user.email}</span>
          </p>
          <Button onClick={() => logout('/delivery-partner/login')} className="w-full">
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
