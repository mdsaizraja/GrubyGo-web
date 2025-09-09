
'use client';

import Header from '@/components/header';
import { Card, CardContent } from '@/components/ui/card';
import { Carrot, Milk, Cookie, GlassWater, Wheat, ScanFace, Baby, PawPrint, Flower2, NotebookPen, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';

const grocerySubcategories = [
  { name: 'Fresh fruits & vegetables', slug: 'fresh-fruits-vegetables', icon: <Image src="https://picsum.photos/200/200?image=582" alt="Fresh fruits & vegetables" width={100} height={100} className="rounded-full" data-ai-hint="fruits vegetables" /> },
  { name: 'Milk products', slug: 'milk-products', icon: <Milk className="h-10 w-10" /> },
  { name: 'Snacks & beverages', slug: 'snacks-beverages', icon: <Cookie className="h-10 w-10" /> },
  { name: 'Cold drinks & juices', slug: 'cold-drinks-juices', icon: <GlassWater className="h-10 w-10" /> },
  { name: 'Atta, rice, dal & oil', slug: 'staples', icon: <Wheat className="h-10 w-10" /> },
  { name: 'Personal & cleaning', slug: 'personal-cleaning', icon: <ScanFace className="h-10 w-10" /> },
  { name: 'Baby care', slug: 'baby-care', icon: <Baby className="h-10 w-10" /> },
  { name: 'Pet food', slug: 'pet-food', icon: <PawPrint className="h-10 w-10" /> },
  { name: 'Puja needs', slug: 'puja-needs', icon: <Flower2 className="h-10 w-10" /> },
  { name: 'Stationery', slug: 'stationery', icon: <NotebookPen className="h-10 w-10" /> },
  { name: 'Beauty & skincare', slug: 'beauty-skincare', icon: <Sparkles className="h-10 w-10" /> },
];

function SubCategoryCard({ name, slug, icon }: { name: string, slug: string, icon: React.ReactNode }) {
    return (
        <Link href={`/grocery/${slug}`} passHref>
            <div className="group block cursor-pointer">
                <Card className="h-full w-full overflow-hidden transition-all duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-xl group-hover:border-primary">
                    <CardContent className="flex flex-col items-center justify-center p-4 sm:p-6 aspect-square">
                        <div className="text-primary transition-colors duration-300 ease-in-out group-hover:text-primary">
                            {icon}
                        </div>
                        <h3 className="mt-4 text-base sm:text-lg font-semibold text-center text-foreground transition-colors duration-300 ease-in-out group-hover:text-primary">
                            {name}
                        </h3>
                    </CardContent>
                </Card>
            </div>
        </Link>
    );
}

export default function GroceryPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);
    
    if (loading) {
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
          <h1 className="text-3xl font-bold tracking-tight mb-2">Grocery</h1>
          <p className="text-muted-foreground mb-8">Shop by subcategory</p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {grocerySubcategories.map((subcategory, index) => (
              <SubCategoryCard 
                key={subcategory.slug}
                name={subcategory.name}
                slug={subcategory.slug}
                icon={subcategory.icon}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
