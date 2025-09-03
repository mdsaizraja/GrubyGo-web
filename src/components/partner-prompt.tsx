
'use client';

import { useEasterEgg } from '@/context/easter-egg-context';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Store, Bike, X, ArrowRightCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from './ui/button';

export function PartnerPrompt() {
  const { isVisible, hidePrompt } = useEasterEgg();

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 animate-in fade-in-50">
      <div className="relative max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8">
         <Button
            size="icon"
            variant="ghost"
            onClick={hidePrompt}
            className="absolute -top-12 right-0 rounded-full h-10 w-10 text-white hover:bg-white/20 hover:text-white"
        >
            <X className="h-6 w-6" />
            <span className="sr-only">Close prompt</span>
        </Button>
        <Link href="/auth/sign-up?role=seller" onClick={hidePrompt}>
            <Card className="group relative bg-card text-card-foreground p-8 md:p-12 text-center transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl">
                <Store className="h-20 w-20 mx-auto mb-6 text-primary" />
                <CardTitle className="text-3xl font-headline mb-2">Become a Seller</CardTitle>
                <CardDescription className="text-lg text-muted-foreground">
                    Reach new customers and grow your business with our platform.
                </CardDescription>
                <ArrowRightCircle className="absolute top-6 right-6 h-6 w-6 text-muted-foreground opacity-30 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-1" />
            </Card>
        </Link>
        <Link href="/auth/sign-up?role=delivery" onClick={hidePrompt}>
             <Card className="group relative bg-card text-card-foreground p-8 md:p-12 text-center transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl">
                <Bike className="h-20 w-20 mx-auto mb-6 text-primary" />
                <CardTitle className="text-3xl font-headline mb-2">Become a Delivery Partner</CardTitle>
                <CardDescription className="text-lg text-muted-foreground">
                    Earn flexibly on your own schedule. All you need is a vehicle.
                </CardDescription>
                 <ArrowRightCircle className="absolute top-6 right-6 h-6 w-6 text-muted-foreground opacity-30 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-1" />
            </Card>
        </Link>
      </div>
    </div>
  );
}
