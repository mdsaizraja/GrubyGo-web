
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Loader2, ShoppingCart, UtensilsCrossed, Pill, Laptop, Frown, Info } from 'lucide-react';
import Header from '@/components/header';
import CategoryCard from '@/components/category-card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Image from 'next/image';
import LocationRequestDialog from '@/components/location-request-dialog';
import { useLocation } from '@/hooks/use-location';
import Autoplay from 'embla-carousel-autoplay';
import { Card, CardContent } from '@/components/ui/card';


const categories = [
    {
      title: 'Grocery',
      icon: <ShoppingCart className="h-10 w-10" />,
      href: '/grocery',
    },
    {
      title: 'Food',
      icon: <UtensilsCrossed className="h-10 w-10" />,
      href: '/food',
    },
    {
      title: 'Pharmacy',
      icon: <Pill className="h-10 w-10" />,
      href: '/pharmacy',
    },
    {
      title: 'Electronics',
      icon: <Laptop className="h-10 w-10" />,
      href: '/electronics',
    }
];

const banners = [
  { src: 'https://picsum.photos/1200/500', alt: 'Fresh groceries delivered fast', hint: 'grocery delivery' },
  { src: 'https://picsum.photos/1200/500?random=2', alt: 'Delicious restaurant meals at your doorstep', hint: 'restaurant food' },
  { src: 'https://picsum.photos/1200/500?random=3', alt: 'Medicines and healthcare products anytime', hint: 'pharmacy online' },
];


export default function CustomerDashboardPage() {
  const { user, userType, loading: authLoading } = useAuth();
  const { pincode, loading: locationLoading, isServiceable, address } = useLocation();
  const router = useRouter();

  const plugin = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  )

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (userType && userType !== 'customer') {
        router.push(`/${userType}/dashboard`);
      }
    }
  }, [user, userType, authLoading, router]);

  const loading = authLoading || locationLoading || userType !== 'customer';

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <LocationRequestDialog isOpen={!pincode && !locationLoading} />
      <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
        <Header />
        <main className="flex-grow">
           <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <p className="font-bold text-blue-800">Debugging Info:</p>
                    <p className="text-sm text-blue-700">Detected Pincode: {pincode || 'Not found'}</p>
                     <p className="text-sm text-blue-700">Full Address: {address || 'Not available'}</p>
                    <p className="text-sm text-blue-700">Is Serviceable: {isServiceable === null ? 'Checking...' : String(isServiceable)}</p>
                  </CardContent>
                </Card>
            </div>
          {isServiceable === false ? (
             <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] text-center px-4">
                <Frown className="h-16 w-16 text-muted-foreground mb-4" />
                <h2 className="text-2xl font-semibold">Service Unavailable</h2>
                <p className="text-muted-foreground mt-2 max-w-md">
                    We're sorry, but we don't currently offer delivery services in your selected area. We're working on expanding our reach!
                </p>
            </div>
          ) : (
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-12">
                <Carousel 
                    plugins={[plugin.current]}
                    className="w-full rounded-lg overflow-hidden shadow-lg"
                    onMouseEnter={plugin.current.stop}
                    onMouseLeave={plugin.current.reset}
                  >
                    <CarouselContent>
                        {banners.map((banner, index) => (
                        <CarouselItem key={index}>
                            <div className="relative aspect-[12/5] w-full">
                                <Image 
                                    src={banner.src} 
                                    alt={banner.alt} 
                                    fill 
                                    priority={index === 0}
                                    className="object-cover"
                                    data-ai-hint={banner.hint}
                                />
                            </div>
                        </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                </Carousel>
              
              <div>
                  <h2 className="text-2xl font-bold tracking-tight mb-4">Shop by Category</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                  {categories.map((category, index) => (
                      <CategoryCard
                      key={category.title}
                      href={category.href}
                      icon={category.icon}
                      title={category.title}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${index * 100}ms` }}
                      />
                  ))}
                  </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
