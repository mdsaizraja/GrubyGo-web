
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProductsByCategory, type Product } from '@/lib/firestore';
import { Loader2, ArrowLeft } from 'lucide-react';
import Header from '@/components/header';
import { useAuth } from '@/hooks/use-auth';
import ProductCard from '@/components/product-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function SubCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const subcategory = Array.isArray(params.subcategory) ? params.subcategory[0] : params.subcategory;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (subcategory) {
      setLoading(true);
      getProductsByCategory('grocery', subcategory)
        .then(setProducts)
        .catch(error => {
          console.error(`Error fetching products:`, error);
        })
        .finally(() => setLoading(false));
    }
  }, [subcategory]);
  
  if (authLoading || loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  const subcategoryTitle = subcategory.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
      <Header />
      <main className="flex-grow">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8">
            <div className="mb-6">
                <Link href="/grocery">
                    <Button variant="outline">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Subcategories
                    </Button>
                </Link>
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">{subcategoryTitle}</h1>
            <p className="text-muted-foreground mb-8">Browse products in this subcategory</p>

            {products.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {products.map(product => (
                       <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <h2 className="text-xl font-medium">No Products Found</h2>
                    <p className="text-muted-foreground mt-2">There are currently no products available in this subcategory.</p>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}
