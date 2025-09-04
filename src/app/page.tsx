
import { foodCategories, restaurants } from '@/lib/data';
import { RestaurantCard } from '@/components/restaurant-card';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function Home() {
  return (
    <>
      <section className="bg-muted/50 w-full py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 font-headline">
            Explore Food Categories
          </h2>
          <ScrollArea className="w-full">
            <div className="flex space-x-4 pb-4">
              {foodCategories.map((cat, index) => (
                <Link
                  key={cat.name}
                  href="#"
                  className="flex-shrink-0 animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <Card className="hover:bg-muted transition-colors p-1 rounded-full shadow-sm hover:shadow-md">
                    <div className="flex items-center gap-3 p-3">
                      <cat.icon className="h-6 w-6 text-primary" />
                      <span className="font-medium whitespace-nowrap">{cat.name}</span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      </section>

      <section className="w-full py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-left mb-8 font-headline">
            Nearby Restaurants
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {restaurants.map((restaurant, index) => (
              <div
                key={restaurant.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <RestaurantCard restaurant={restaurant} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
