'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProductCard } from '@/components/product-card';
import { categories } from '@/lib/data';
import type { Product } from '@/lib/data';
import { ScrollArea } from './ui/scroll-area';

export function ProductDisplay({ products }: { products: Product[] }) {
  const displayCategories = categories.filter(c => c !== 'Deli');
  return (
    <Tabs defaultValue="All" className="w-full">
      <ScrollArea className="w-full">
        <TabsList className="grid w-max grid-cols-10 mb-4">
          {displayCategories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </ScrollArea>
      {displayCategories.map((cat) => (
        <TabsContent key={cat} value={cat}>
          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-4 animate-in fade-in-50">
            {(cat === 'All'
              ? products
              : products.filter((p) => {
                  if (cat === 'Non-food & Pharmacy') {
                    return p.category === 'Pharmacy' || p.category === 'Non-food & Pharmacy';
                  }
                  if(cat === 'Fresh Produce') {
                    return p.category === 'Fresh Produce'
                  }
                  return p.category === cat;
                })
            ).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
