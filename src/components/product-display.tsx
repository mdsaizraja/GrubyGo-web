'use client';

import { ProductCard } from '@/components/product-card';
import { categoryDetails } from '@/lib/data';
import type { Product } from '@/lib/data';

export function ProductDisplay({ products }: { products: Product[] }) {
  return (
    <div className="space-y-12">
      {categoryDetails.map((cat) => {
        const categoryProducts = products.filter((p) => {
          if (cat.name === 'All') return true;
          if (cat.name === 'Non-food & Pharmacy') {
            return p.category === 'Pharmacy' || p.category === 'Non-food & Pharmacy';
          }
          if(cat.name === 'Fresh Produce') {
            return p.category === 'Fresh Produce'
          }
          return p.category === cat.name;
        });

        if (cat.name === 'All' || categoryProducts.length === 0) return null;

        return (
          <section key={cat.name} id={cat.name.toLowerCase().replace(/ & /g, '-')} className="w-full scroll-mt-40">
             <h2 className="text-3xl font-bold font-headline mb-6 flex items-center gap-3">
              <cat.icon className="h-8 w-8 text-primary" />
              {cat.name}
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4 animate-in fade-in-50">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
