import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CategoryCard } from '@/components/category-card';
import { ShoppingBasket, UtensilsCrossed, Pill, Cog, Printer } from 'lucide-react';

const categories = [
  {
    title: 'Groceries',
    description: 'Fresh produce, pantry staples, and more.',
    icon: <ShoppingBasket className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-green-100 to-green-200',
    textColor: 'text-green-900',
  },
  {
    title: 'Food',
    description: 'Order from your favorite local restaurants.',
    icon: <UtensilsCrossed className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-orange-100 to-orange-200',
    textColor: 'text-orange-900',
  },
  {
    title: 'Pharmacy',
    description: 'Over-the-counter essentials delivered.',
    icon: <Pill className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-blue-100 to-blue-200',
    textColor: 'text-blue-900',
  },
  {
    title: 'Services',
    description: 'Book appointments for various home services.',
    icon: <Cog className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-purple-100 to-purple-200',
    textColor: 'text-purple-900',
  },
  {
    title: 'Print',
    description: 'Get documents and photos printed on demand.',
    icon: <Printer className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-yellow-100 to-yellow-200',
    textColor: 'text-yellow-900',
  },
];

export default function Home() {
  return (
    <>
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="animate-text-reveal [animation-fill-mode:backwards]">
          <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight mb-4">
            Delivered in 10 minutes.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8 animate-text-reveal [animation-fill-mode:backwards] [animation-delay:0.5s]">
           Lightning-fast delivery, right to your door. Get what you need, when you need it, from groceries to prepared food, to medicine.
          </p>
          <div className="animate-fade-in-up [animation-fill-mode:backwards] [animation-delay:1s]">
            <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Link href="/dashboard">Start Shopping</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-muted/50 w-full py-16">
        <div className="container mx-auto px-4">
           <h2 className="text-3xl font-bold text-center mb-10 font-headline">What are you looking for?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {categories.map((category, index) => (
               <div
                key={category.title}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <CategoryCard {...category} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
