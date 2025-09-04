
'use client';

import { restaurants, foodCategories } from '@/lib/data';
import { RestaurantCard } from '@/components/restaurant-card';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { AiSuggestions } from '@/components/ai-suggestions';

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRestaurants = restaurants.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <div className="lg:col-span-3">
           <div className="relative w-full max-w-sm mb-6 md:hidden">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search restaurants..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
          </div>
          <div className="mb-8">
            <h2 className="text-xl font-bold font-headline mb-4">Categories</h2>
            <ScrollArea className="w-full">
              <div className="flex space-x-4 pb-4">
                {foodCategories.map((cat) => (
                  <Link
                    key={cat.name}
                    href={`#`}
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
          <div className="sticky top-20 bg-background z-10 py-4 -mx-4 px-4 mb-6 hidden md:block">
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search restaurants or cuisines..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
          </div>
           <div className="space-y-12">
            <h2 className="text-3xl font-bold font-headline mb-6 flex items-center gap-3">
              Nearby Restaurants
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {filteredRestaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
          </div>
        </div>

        <aside className="lg:col-span-1 lg:sticky top-24">
           <h2 className="text-xl font-bold font-headline mb-4">For You</h2>
          <AiSuggestions />
        </aside>
      </div>
    </div>
  );
}
