
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getSellerData, getProductsBySeller, type SellerData, type Product, type FoodProduct } from '@/lib/firestore';
import { Loader2, ArrowLeft, Star, Clock, MapPin } from 'lucide-react';
import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from '@/hooks/use-location';
import { haversineDistance } from '@/lib/utils';
import ProductCard from '@/components/product-card';
import Image from 'next/image';

export default function SellerPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { location, loading: locationLoading } = useLocation();
  
  const sellerId = params.sellerId as string;

  const [seller, setSeller] = useState<SellerData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (sellerId) {
      setLoading(true);
      Promise.all([
        getSellerData(sellerId),
        getProductsBySeller(sellerId)
      ]).then(([sellerData, productData]) => {
        setSeller(sellerData);
        setProducts(productData);
      }).catch(error => {
        console.error(`Error fetching seller details:`, error);
      }).finally(() => {
        setLoading(false);
      });
    }
  }, [sellerId]);

  const distance = useMemo(() => {
    if (!location || !seller?.latitude || !seller?.longitude) return undefined;
    return haversineDistance(
        { latitude: location.latitude, longitude: location.longitude },
        { latitude: seller.latitude, longitude: seller.longitude }
    );
  }, [location, seller]);
  
  const deliveryTime = useMemo(() => {
    if (seller?.category !== 'food') {
        return '25-30 min';
    }
    const foodProducts = products.filter(p => p.category === 'food') as FoodProduct[];
    if (foodProducts.length === 0) {
        return '25-30 min';
    }

    const totalMakingTime = foodProducts.reduce((sum, p) => sum + (p.makingTime || 0), 0);
    const avgMakingTime = totalMakingTime / foodProducts.length;

    const baseDeliveryTime = 15;
    const minTime = Math.round(avgMakingTime + baseDeliveryTime - 5);
    const maxTime = Math.round(avgMakingTime + baseDeliveryTime + 5);

    return `${minTime}-${maxTime} min`;
  }, [seller, products]);

  if (authLoading || loading || locationLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!seller) {
      return (
        <div className="flex h-screen w-screen items-center justify-center">
          <p>Seller not found.</p>
        </div>
      )
  }

  const heroImage = products[0]?.productImage || `https://picsum.photos/1200/400?grayscale&blur=1&random=${seller.uid}`;

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
      <Header />
      <main className="flex-grow">
        <div className="w-full max-w-7xl mx-auto">
            <div className="relative h-48 md:h-64 w-full">
                <Image 
                    src={heroImage}
                    alt={`${seller.shopName} banner`}
                    fill
                    className="object-cover"
                    priority
                    data-ai-hint="restaurant food"
                />
                <div className="absolute inset-0 bg-black/40" />
                 <div className="absolute top-4 left-4">
                    <Button variant="secondary" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="h-5 w-5" />
                        <span className="sr-only">Back</span>
                    </Button>
                </div>
            </div>

            <div className="px-4 sm:px-6 py-6 -mt-16 relative z-10">
                <div className="bg-card rounded-xl shadow-lg p-6">
                    <h1 className="text-3xl font-bold tracking-tight">{seller.shopName}</h1>
                    <p className="text-muted-foreground capitalize mt-1">{seller.cuisineType || seller.category}</p>
                    
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground mt-3">
                         <div className="flex items-center gap-1.5">
                            <Star className="h-4 w-4 text-amber-500" />
                            <span className="font-semibold text-foreground">{seller.rating || 4.2}</span>
                            <span>(500+ ratings)</span>
                        </div>
                        <span className="text-muted-foreground/50 hidden sm:inline">|</span>
                         <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />
                            <span>{deliveryTime}</span>
                        </div>
                         {distance !== undefined && (
                           <>
                            <span className="text-muted-foreground/50 hidden sm:inline">|</span>
                            <div className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4" />
                                <span>{distance.toFixed(1)} km away</span>
                            </div>
                           </>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="px-4 sm:px-6 pb-12">
                 <h2 className="text-2xl font-bold tracking-tight mb-6">Menu</h2>
                 {products.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {products.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                     <div className="text-center py-16">
                        <h2 className="text-xl font-medium">No Products Found</h2>
                        <p className="text-muted-foreground mt-2">This shop hasn't added any products yet.</p>
                    </div>
                )}
            </div>
        </div>
      </main>
    </div>
  );
}
