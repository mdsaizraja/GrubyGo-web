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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  phone: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  accountType: z.enum(['customer', 'seller', 'delivery'], {
    required_error: 'You need to select an account type.',
  }),
  shopName: z.string().optional(),
  shopCategory: z.enum(['Grocery', 'Pharmacy', 'Food']).optional(),
}).refine(data => {
  if (data.accountType === 'seller') {
    return !!data.shopName && data.shopName.length > 0;
  }
  return true;
}, {
  message: 'Shop name is required for sellers.',
  path: ['shopName'],
}).refine(data => {
  if (data.accountType === 'seller') {
    return !!data.shopCategory;
  }
  return true;
}, {
  message: 'Shop category is required for sellers.',
  path: ['shopCategory'],
});

const accountTypeHeadlines = {
  customer: {
    title: 'Create an Account',
    description: 'Join GrubyGo to get your essentials delivered.',
  },
  seller: {
    title: 'Become a Seller',
    description: 'Reach new customers and grow your business with our platform.',
  },
  delivery: {
    title: 'Become a Delivery Partner',
    description: 'Earn flexibly on your own schedule. All you need is a vehicle.',
  },
};


export function SignUpForm() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'customer';

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      accountType: 'customer',
    },
  });

  useEffect(() => {
    if (role === 'seller' || role === 'delivery' || role === 'customer') {
      form.setValue('accountType', role);
    }
  }, [role, form]);


  const accountType = form.watch('accountType');

  const { title, description } = accountTypeHeadlines[accountType as keyof typeof accountTypeHeadlines] || accountTypeHeadlines.customer;

  function onSubmit(values: z.infer<typeof formSchema>) {
    // In a real app, you would handle registration and OTP verification here.
    console.log(values);
    alert('Signed up successfully! (Check console for values)');
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl font-headline">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
             <FormField
              control={form.control}
              name="accountType"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormLabel>I am a...</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {accountType === 'seller' && (
              <>
                <FormField
                  control={form.control}
                  name="shopName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Shop Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. The Corner Store" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="shopCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Shop Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Grocery">Grocery</SelectItem>
                          <SelectItem value="Pharmacy">Pharmacy</SelectItem>
                          <SelectItem value="Food">Food</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 123 456 7890" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">
              Create Account
            </Button>
          </form>
        </Form>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link href="/auth/sign-in" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
