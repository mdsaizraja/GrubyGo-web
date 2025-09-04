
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
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  phone: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  otp: z.string().length(6, { message: 'OTP must be 6 digits.' }).optional(),
});

const FIXED_OTP = '123456';

export function SignInForm() {
  const [isOtpSent, setIsOtpSent] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: '',
      otp: '',
    },
  });

  const handleFormSubmit = (values: z.infer<typeof formSchema>) => {
    if (!isOtpSent) {
      // This is the "Get OTP" phase
      console.log('Requesting OTP for:', values.phone);
      setIsOtpSent(true);
      toast({
        title: 'OTP Sent',
        description: `Enter the OTP to sign in. (Hint: it's ${FIXED_OTP})`,
      });
    } else {
      // This is the "Verify OTP" phase
      if (values.otp === FIXED_OTP) {
        console.log('Login successful with values:', values);
        toast({
          title: 'Success!',
          description: 'You have been signed in successfully.',
          variant: 'default',
        });
        // Here you would typically navigate the user or update the app's auth state
      } else {
        form.setError('otp', {
          type: 'manual',
          message: 'Invalid OTP. Please try again.',
        });
        toast({
          title: 'Error',
          description: 'The OTP you entered is incorrect.',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <Card className="w-full max-w-md border-0 shadow-none">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-headline">Welcome!</CardTitle>
        <CardDescription>Enter your phone number to sign in or create an account.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your phone number" {...field} disabled={isOtpSent} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isOtpSent && (
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>One-Time Password (OTP)</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter 6-digit OTP" {...field} autoFocus />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <Button type="submit" className="w-full">
              {isOtpSent ? 'Verify OTP' : 'Continue'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
