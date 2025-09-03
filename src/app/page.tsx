import { products } from '@/lib/data';
import { ProductDisplay } from '@/components/product-display';
import { AiSuggestions } from '@/components/ai-suggestions';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <section className="mb-12 text-center">
        <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight mb-4">
          Your daily essentials, delivered.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
          From fresh groceries and delicious meals to pharmacy needs, GrubGrab brings everything you need right to your doorstep, fast.
        </p>
        <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Link href="#products">Start Shopping</Link>
        </Button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <section id="products" className="w-full">
            <h2 className="text-3xl font-bold font-headline mb-6">Browse Products</h2>
            <ProductDisplay products={products} />
          </section>
        </div>
        <aside className="lg:col-span-1">
          <div className="sticky top-24">
             <h2 className="text-3xl font-bold font-headline mb-6 lg:mb-0"></h2>
            <AiSuggestions />
          </div>
        </aside>
      </div>
    </div>
  );
}
