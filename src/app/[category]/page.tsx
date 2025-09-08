
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProductsByCategory, type Product } from '@/lib/firestore';
import { Loader2, ArrowLeft } from 'lucide-react';
import Header from '@/components/header';
import ProductCard from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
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
      setLoading(true);
      getProductsByCategory(category)
        .then(setProducts)
        .catch(error => {
          console.error(`Error fetching ${category} products:`, error);
        })
        .finally(() => setLoading(false));
    }
  }, [category]);

  const pageTitle = category ? `${category.charAt(0).toUpperCase() + category.slice(1)}` : 'Products';

  if (authLoading || loading) {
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
            <div className="mb-6 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => router.push('/dashboard')}>
                        <ArrowLeft className="h-4 w-4" />
                        <span className="sr-only">Back</span>
                    </Button>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight capitalize">{pageTitle}</h1>
                </div>
            </div>

            {products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <h2 className="text-xl font-medium">No Products Found</h2>
                    <p className="text-muted-foreground mt-2">There are currently no products available in this category.</p>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}
