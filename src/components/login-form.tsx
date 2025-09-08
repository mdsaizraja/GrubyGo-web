
'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import Logo from './logo';
import { useEffect, useState } from 'react';
import { Bike, Loader2, Store, Phone, KeyRound } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import type { ConfirmationResult } from 'firebase/auth';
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

export default function LoginForm() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user, userType, signInWithPhoneNumber, confirmPhoneNumberSignIn, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    if (user && userType === 'customer') {
      router.push('/dashboard');
    }
  }, [user, userType, router]);

  const handlePhoneSignIn = async () => {
    if (loading) return;
    setLoading(true);
    const fullPhoneNumber = `+91${phone}`;
    try {
      const result = await signInWithPhoneNumber(fullPhoneNumber, 'recaptcha-container');
      setConfirmationResult(result);
      toast({
        title: 'OTP Sent',
        description: 'Please check your phone for the verification code.',
      });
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

  const handleOtpSubmit = async () => {
    if (loading || !confirmationResult) return;
    setLoading(true);
    try {
      await confirmPhoneNumberSignIn(confirmationResult, otp, 'customer');
      toast({ title: 'Login Successful' });
    } catch (error: any) {
      toast({
        title: 'OTP Error',
        description: 'Invalid OTP. Please try again.',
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
      await signInWithGoogle('customer');
      toast({ title: 'Login Successful' });
    } catch (error: any) {
      // Error is already handled in auth context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div id="recaptcha-container" className="my-4"></div>
      <div className="w-full max-w-sm mx-auto">
        <div className="w-full">
            <Logo className="mx-auto text-center" />
            <h2 className="mt-6 text-center text-xl sm:text-2xl font-semibold text-foreground/80">
              Sign in to your account
            </h2>
        </div>

        <div className="mt-8 w-full">
            <Card>
            <CardHeader>
                <CardTitle>Customer Login</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {!confirmationResult ? (
                <div className="space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative flex items-center">
                        <Phone className="absolute left-3 h-4 w-4 text-muted-foreground" />
                        <span className="pl-10 pr-2 text-sm text-muted-foreground border-r">+91</span>
                        <Input id="phone" type="tel" placeholder="98765 43210" required value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} className="pl-4 w-full rounded-l-none border-l-0" />
                    </div>
                    </div>
                    <Button type="button" className="w-full" onClick={handlePhoneSignIn} disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Code
                    </Button>
                </div>
                ) : (
                <div className="space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="otp">Enter OTP</Label>
                    <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="otp" type="text" placeholder="123456" required value={otp} onChange={(e) => setOtp(e.target.value)} className="pl-10"/>
                    </div>
                    </div>
                    <Button type="button" className="w-full" onClick={handleOtpSubmit} disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Verify OTP
                    </Button>
                </div>
                )}

                <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                </div>
                </div>
                <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={loading}>
                {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <GoogleIcon className="mr-2 h-4 w-4" />
                )}
                Sign in with Google
                </Button>
                <p className="mt-2 text-xs text-center text-gray-600">
                By signing in, you agree to our{' '}
                <Link href="#" className="font-medium text-primary hover:text-primary/90">
                    Terms of Service
                </Link>
                </p>
            </CardContent>
            </Card>
        </div>

        <div className="mt-8 w-full">
            <Card>
            <CardHeader>
                <CardTitle>Partner Login</CardTitle>
                <CardDescription>Are you a seller or a delivery partner?</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link href="/seller/login" className="w-full">
                <Button variant="outline" className="w-full">
                    <Store className="mr-2 h-4 w-4" />
                    Seller
                </Button>
                </Link>
                <Link href="/delivery-partner/login" className="w-full">
                <Button variant="outline" className="w-full">
                    <Bike className="mr-2 h-4 w-4" />
                    Delivery
                </Button>
                </Link>
            </CardContent>
            </Card>
        </div>
        <p className="mt-8 text-center text-sm text-gray-500">
            &copy; {year} GrubyGo. All rights reserved.
        </p>
      </div>
    </div>
  );
}
