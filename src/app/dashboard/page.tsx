import { products, categoryDetails } from '@/lib/data';
import { ProductDisplay } from '@/components/product-display';
import { AiSuggestions } from '@/components/ai-suggestions';
import Link from 'next/link';
import { Card } from '@/components/ui/card';

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <aside className="lg:col-span-1 lg:sticky top-24">
          <Card>
            <nav className="p-4">
              <h2 className="text-xl font-bold font-headline mb-4">Categories</h2>
              <ul>
                {categoryDetails.map((cat) => (
                  <li key={cat.name}>
                    <Link
                      href={`#${cat.name.toLowerCase().replace(/ & /g, '-')}`}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <cat.icon className="h-5 w-5 text-primary" />
                      <span className="font-medium">{cat.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Card>
          <div className="mt-8">
             <h2 className="text-xl font-bold font-headline mb-4">For You</h2>
            <AiSuggestions />
          </div>
        </aside>

        <div className="lg:col-span-3">
          <ProductDisplay products={products} />
        </div>
      </div>
    </div>
  );
}
