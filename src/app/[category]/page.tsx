
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProductsByCategory, type Product } from '@/lib/firestore';
import { Loader2, AlertTriangle } from 'lucide-react';
import Header from '@/components/header';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from '@/hooks/use-location';
import ProductCard from '@/components/product-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { location, loading: locationLoading, isServiceable } = useLocation();
  
  const category = Array.isArray(params.category) ? params.category[0] : params.category;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (category) {
        if (category === 'grocery') {
            router.replace('/grocery');
            return;
        }
      setLoading(true);
      getProductsByCategory(category)
        .then(setProducts)
        .catch(error => {
          console.error(`Error fetching ${category} products:`, error);
        })
        .finally(() => setLoading(false));
    }
  }, [category, router]);
  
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
            {isServiceable === false && (
                <Alert variant="destructive" className="mb-6">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Outside Service Area</AlertTitle>
                    <AlertDescription>
                        We do not currently deliver to your selected location. You can browse products, but you won't be able to place an order.
                    </AlertDescription>
                </Alert>
            )}
            <h1 className="text-3xl font-bold tracking-tight mb-8 capitalize">{category}</h1>
            <div className="mt-6">
                {products.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {products.map(product => (
                           <ProductCard key={product.id} product={product} disabled={isServiceable === false} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <h2 className="text-xl font-medium">No Products Found</h2>
                        <p className="text-muted-foreground mt-2">There are currently no products available in this category.</p>
                    </div>
                )}
            </div>
        </div>
      </main>
    </div>
  );
}
