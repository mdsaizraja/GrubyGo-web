
'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Restaurant } from '@/lib/data';
import { Star, Clock } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <Link href={`/restaurant/${restaurant.id}`} className="block group">
      <Card className="overflow-hidden transition-all duration-300 h-full flex flex-col hover:shadow-xl hover:-translate-y-1">
        <CardHeader className="p-0 relative">
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            width={600}
            height={400}
            className="object-cover w-full h-40 transition-transform duration-300 group-hover:scale-105"
            data-ai-hint={restaurant['data-ai-hint']}
          />
        </CardHeader>
        <CardContent className="p-4 flex-grow flex flex-col">
          <CardTitle className="text-lg font-headline mb-1">{restaurant.name}</CardTitle>
          <p className="text-sm text-muted-foreground mb-3">{restaurant.cuisine}</p>
          <div className="flex justify-between items-center text-sm mt-auto text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="font-bold text-foreground">{restaurant.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{restaurant.deliveryTime}</span>
            </div>
             <div className="font-semibold">
                <span>{restaurant.priceRange}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
