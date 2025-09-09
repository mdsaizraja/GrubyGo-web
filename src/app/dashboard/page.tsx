
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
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
import { getApprovedSellers, getProductsBySeller, type SellerData, type Product } from '@/lib/firestore';
import { haversineDistance } from '@/lib/utils';
import ShopCard from '@/components/shop-card';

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
  const { location, loading: locationLoading } = useLocation();
  const router = useRouter();

  const [sellers, setSellers] = useState<SellerData[]>([]);
  const [productsBySeller, setProductsBySeller] = useState<Record<string, Product[]>>({});
  const [fetchingSellers, setFetchingSellers] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
      } else if (userType && userType !== 'customer') {
        router.push(`/${userType}/dashboard`);
      }
    }
  }, [user, userType, authLoading, router]);

  useEffect(() => {
    async function fetchSellers() {
        setFetchingSellers(true);
        try {
            const allSellers = await getApprovedSellers();
            setSellers(allSellers);
        } catch(e) {
            console.error("Error fetching sellers", e);
        } finally {
            setFetchingSellers(false);
        }
    }
    fetchSellers();
  }, []);

  const nearbySellers = useMemo(() => {
    if (!location || !sellers.length) return [];
    
    return sellers.filter(seller => {
        if (!seller.latitude || !seller.longitude) return false;
        const distance = haversineDistance(
            { latitude: location.latitude, longitude: location.longitude },
            { latitude: seller.latitude, longitude: seller.longitude }
        );
        return distance < 10; // Show sellers within 10 km
    }).sort((a, b) => {
         const distanceA = haversineDistance(location, { latitude: a.latitude!, longitude: a.longitude! });
         const distanceB = haversineDistance(location, { latitude: b.latitude!, longitude: b.longitude! });
         return distanceA - distanceB;
    });
  }, [location, sellers]);

  useEffect(() => {
    if (nearbySellers.length > 0) {
      nearbySellers.forEach(seller => {
        if (!productsBySeller[seller.uid]) {
          getProductsBySeller(seller.uid).then(products => {
            setProductsBySeller(prev => ({ ...prev, [seller.uid]: products }));
          });
        }
      });
    }
  }, [nearbySellers, productsBySeller]);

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
      <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
        <Header />
        <main className="flex-grow">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-12">
              <Carousel className="w-full rounded-lg overflow-hidden shadow-lg">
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

            <div>
                 <h2 className="text-2xl font-bold tracking-tight mb-4">Nearby Shops & Restaurants</h2>
                 {fetchingSellers || locationLoading ? (
                    <div className="flex justify-center items-center h-40">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                 ) : nearbySellers.length > 0 ? (
                    <div className="space-y-8">
                        {nearbySellers.map(seller => (
                            <ShopCard 
                                key={seller.uid} 
                                seller={seller} 
                                products={productsBySeller[seller.uid] || []} 
                                distance={location ? haversineDistance(location, { latitude: seller.latitude!, longitude: seller.longitude! }) : undefined}
                            />
                        ))}
                    </div>
                 ) : (
                    <div className="text-center py-16 rounded-lg bg-card border">
                        <h3 className="text-xl font-medium">No Nearby Shops Found</h3>
                        <p className="text-muted-foreground mt-2">We couldn't find any registered shops within 10km of your location.</p>
                    </div>
                 )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
