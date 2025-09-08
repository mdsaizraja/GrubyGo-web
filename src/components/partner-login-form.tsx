
'use client';

import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import Logo from './logo';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { Loader2, Mail, KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" {...props}>
      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.021,35.596,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
  );
}

interface PartnerLoginFormProps {
  type: 'Seller' | 'Delivery Partner' | 'Admin';
}

export default function PartnerLoginForm({ type }: PartnerLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user, userType, signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();
  const { toast } = useToast();
  const [year, setYear] = useState(new Date().getFullYear());
  const router = useRouter();
  
  const partnerType = type.toLowerCase().replace(' ', '-') as 'seller' | 'delivery-partner' | 'admin';

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);
  
  useEffect(() => {
    if (user && userType === partnerType) {
        let path = '/';
        if (type === 'Seller') path = '/seller/dashboard';
        if (type === 'Delivery Partner') path = '/delivery-partner/dashboard';
        if (type === 'Admin') path = '/admin/dashboard';
        router.push(path);
    }
  }, [user, userType, type, router, partnerType])


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      if (isSignUp && type !== 'Admin') {
        await signUpWithEmail(email, password);
        toast({ title: 'Sign Up Successful', description: 'Please log in.' });
        setIsSignUp(false);
      } else {
        await signInWithEmail(email, password, partnerType);
        toast({ title: 'Login Successful' });
      }
    } catch (error: any) {
      toast({
        title: 'Authentication Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await signInWithGoogle(partnerType);
      toast({ title: 'Login Successful' });
    } catch (error: any) {
      // Error handled in context
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-sm">
        <Logo className="mx-auto text-center" />
        <h2 className="mt-6 text-center text-xl sm:text-2xl font-semibold text-foreground/80">
          {isSignUp && type !== 'Admin' ? `Create ${type} Account` : `${type} Sign In`}
        </h2>
      </div>

      <div className="mt-8 w-full max-w-sm">
        <Card className="w-full shadow-lg">
          <CardHeader>
            <CardTitle>{type} Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                 <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSignUp && type !== 'Admin' ? 'Sign Up' : 'Sign In'}
              </Button>
            </form>
            {type !== 'Admin' && (
              <>
                <div className="relative mt-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                  </div>
                </div>
                <Button variant="outline" className="w-full mt-6" onClick={handleGoogleSignIn} disabled={loading}>
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <GoogleIcon className="mr-2 h-4 w-4" />
                  )}
                  Sign in with Google
                </Button>
                <p className="mt-4 text-center text-sm">
                  {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                  <button onClick={() => setIsSignUp(!isSignUp)} className="font-medium text-primary hover:text-primary/90">
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                  </button>
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="mt-8 text-center text-sm text-gray-500">
        <Link href="/login" className="hover:underline">
          &larr; Back to customer login
        </Link>
        <p className="mt-2">&copy; {year} GrubyGo. All rights reserved.</p>
      </div>
    </div>
  );
}
