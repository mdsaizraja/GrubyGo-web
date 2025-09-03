import { products } from '@/lib/data';
import { ProductDisplay } from '@/components/product-display';
import { AiSuggestions } from '@/components/ai-suggestions';

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <section id="products" className="w-full">
            <h2 className="text-3xl font-bold font-headline mb-6">Browse Products</h2>
            <ProductDisplay products={products} />
          </section>
        </div>
        <aside className="lg:col-span-1">
          <div className="sticky top-24">
             <h2 className="text-3xl font-bold font-headline mb-6">For You</h2>
            <AiSuggestions />
          </div>
        </aside>
      </div>
    </div>
  );
}
