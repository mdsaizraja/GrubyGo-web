'use client';

import { RestaurantCard } from '@/components/restaurant-card';
import { foodCategories, restaurants } from '@/lib/data';
import type { Restaurant } from '@/lib/data';

export function ProductDisplay({ restaurants }: { restaurants: Restaurant[] }) {
  return (
    <div className="space-y-12">
      {foodCategories.map((cat) => {
        const categoryRestaurants = restaurants.filter((p) => {
          return p.cuisine === cat.name;
        });

        if (categoryRestaurants.length === 0) return null;

        return (
          <section key={cat.name} id={cat.name.toLowerCase().replace(/ & /g, '-')} className="w-full scroll-mt-40">
             <h2 className="text-3xl font-bold font-headline mb-6 flex items-center gap-3">
              <cat.icon className="h-8 w-8 text-primary" />
              {cat.name}
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4 animate-in fade-in-50">
              {categoryRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
