'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

const formSchema = z.object({
  phone: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  otp: z.string().optional(),
});

export function SignInForm() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: '',
      otp: '',
    },
  });

  const otpSent = !!form.watch('otp');

  function onGetOtp(values: z.infer<typeof formSchema>) {
    // In a real app, you would handle sending OTP here.
    console.log(values);
    form.setValue('otp', '123456'); // Mock OTP
    alert('OTP sent to your phone! (Check console for values)');
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    // In a real app, you would handle authentication here.
    console.log(values);
    alert('Signed in successfully! (Check console for values)');
  }

  return (
    <Card className="w-full max-w-md border-0 shadow-none">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-headline">Welcome!</CardTitle>
        <CardDescription>Enter your phone number to sign in or create an account.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(otpSent ? onSubmit : onGetOtp)} className="space-y-6">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your phone number" {...field} disabled={otpSent} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {otpSent && (
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>One-Time Password (OTP)</FormLabel>
                    <FormControl>
                      <Input placeholder="123456" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <Button type="submit" className="w-full">
              {otpSent ? 'Verify OTP' : 'Continue'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
