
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
import { customerLogin } from '@/service/authService';

const formSchema = z.object({
  phone: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  otp: z.string().length(6, { message: 'OTP must be 6 digits.' }).optional(),
});

// A fixed OTP for demonstration until a real OTP service is integrated.
const FIXED_OTP = '123456';

export function SignInForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: '',
      otp: '',
    },
  });

  const handleFormSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);

    if (!isOtpSent) {
      // Phase 1: Send phone number to the backend to request an OTP
      try {
        const response = await customerLogin({ phone: values.phone });
        console.log('API Response:', response);

        // Assuming your API returns a success message.
        // In a real scenario, the backend would send an SMS, and you might get a success indicator here.
        
        setIsOtpSent(true);
        toast({
          title: 'OTP Sent',
          description: `An OTP has been sent to your phone. (Hint: for now, use ${FIXED_OTP})`,
        });

      } catch (error: any) {
        console.error('API Error:', error);
        toast({
          title: 'API Error',
          description: error.message || 'Failed to send OTP. Please check the console.',
          variant: 'destructive',
        });
      }

    } else {
      // Phase 2: Verify the OTP entered by the user
      // This part still uses a fixed OTP. In a real app, you would send the OTP to your backend for verification.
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
    setIsLoading(false);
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
                    <Input placeholder="Enter your phone number" {...field} disabled={isOtpSent || isLoading} />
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
                      <Input placeholder="Enter 6-digit OTP" {...field} autoFocus disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Processing...' : (isOtpSent ? 'Verify OTP' : 'Continue')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
