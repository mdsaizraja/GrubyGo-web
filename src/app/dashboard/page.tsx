
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2, ShoppingCart, UtensilsCrossed, Pill, Laptop } from 'lucide-react';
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
      title: 'Tobacco',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="16" y1="12" x2="22" y2="12" />
          <polyline points="18 10 20 12 18 14" />
          <path d="M2 12h2" />
          <path d="M6 12h2" />
          <path d="M10 12h2" />
          <path d="M18 8V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1" />
        </svg>
      ),
      href: '/tobacco',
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
  const { location, loading: locationLoading } = useLocation();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (userType && userType !== 'customer') {
        // Logged in, but not as a customer. Redirect them.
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
      <LocationRequestDialog isOpen={!location && !locationLoading} />
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-grow">
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6">
              <Carousel className="w-full rounded-lg overflow-hidden shadow-lg mb-8">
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
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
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
        </main>
      </div>
    </>
  );
}
