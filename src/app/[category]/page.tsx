
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getApprovedSellers, type SellerData, type Product, getProductsBySeller } from '@/lib/firestore';
import { Loader2, ArrowLeft } from 'lucide-react';
import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from '@/hooks/use-location';
import { haversineDistance } from '@/lib/utils';
import ShopCard from '@/components/shop-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProductCard from '@/components/product-card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { location, loading: locationLoading } = useLocation();
  
  const category = Array.isArray(params.category) ? params.category[0] : params.category;

  const [sellers, setSellers] = useState<SellerData[]>([]);
  const [productsBySeller, setProductsBySeller] = useState<Record<string, Product[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (category) {
      setLoading(true);
      getApprovedSellers()
        .then(allSellers => {
          const categorySellers = allSellers.filter(s => s.category === category);
          setSellers(categorySellers);
        })
        .catch(error => {
          console.error(`Error fetching ${category} sellers:`, error);
        })
        .finally(() => setLoading(false));
    }
  }, [category]);
  
  const nearbySellers = useMemo(() => {
    if (!location || !sellers.length) return sellers;
    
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
  
  const allNearbyProducts = useMemo(() => {
    return Object.values(productsBySeller).flat();
  }, [productsBySeller]);


  if (authLoading || loading || locationLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
      <Header />
      <main className="flex-grow">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8">
            <Tabs defaultValue="shops" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="shops">View by Shop</TabsTrigger>
                    <TabsTrigger value="products">View by Product</TabsTrigger>
                </TabsList>
                <TabsContent value="shops" className="mt-6">
                    {nearbySellers.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                        <div className="text-center py-16">
                            <h2 className="text-xl font-medium">No Nearby Shops Found</h2>
                            <p className="text-muted-foreground mt-2">There are currently no shops available in this category near you.</p>
                        </div>
                    )}
                </TabsContent>
                <TabsContent value="products" className="mt-6">
                     {allNearbyProducts.length > 0 ? (
                        <Carousel
                          opts={{
                            align: "start",
                          }}
                          className="w-full"
                        >
                          <CarouselContent>
                            {allNearbyProducts.map((product) => (
                              <CarouselItem key={product.id} className="basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5">
                                 <div className="p-1 h-full">
                                    <ProductCard product={product} />
                                </div>
                              </CarouselItem>
                            ))}
                          </CarouselContent>
                          <CarouselPrevious />
                          <CarouselNext />
                        </Carousel>
                    ) : (
                        <div className="text-center py-16">
                            <h2 className="text-xl font-medium">No Products Found</h2>
                            <p className="text-muted-foreground mt-2">No products are available from nearby shops in this category.</p>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
      </main>
    </div>
  );
}
