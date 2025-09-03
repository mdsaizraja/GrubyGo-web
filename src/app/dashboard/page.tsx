import { products, categoryDetails } from '@/lib/data';
import { ProductDisplay } from '@/components/product-display';
import { AiSuggestions } from '@/components/ai-suggestions';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <div className="lg:col-span-3">
          <div className="mb-8">
            <h2 className="text-xl font-bold font-headline mb-4">Categories</h2>
            <ScrollArea className="w-full">
              <div className="flex space-x-4 pb-4">
                {categoryDetails.map((cat) => (
                  <Link
                    key={cat.name}
                    href={`#${cat.name.toLowerCase().replace(/ & /g, '-')}`}
                    className="flex-shrink-0"
                  >
                    <Card className="hover:bg-muted transition-colors">
                      <div className="flex items-center gap-3 p-3">
                        <cat.icon className="h-5 w-5 text-primary" />
                        <span className="font-medium whitespace-nowrap">{cat.name}</span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </div>
          <ProductDisplay products={products} />
        </div>

        <aside className="lg:col-span-1 lg:sticky top-24">
           <h2 className="text-xl font-bold font-headline mb-4">For You</h2>
          <AiSuggestions />
        </aside>
      </div>
    </div>
  );
}
