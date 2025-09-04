
'use client';

import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/cart-context';
import { ShoppingCart, Minus, Plus, Star, Clock } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { RestaurantCard } from '@/components/restaurant-card';
import { restaurants, Restaurant } from '@/lib/data';

// This is a temporary mock since we don't have real product data for restaurants yet
const mockFoodItems: any[] = [
    { id: 101, name: 'Margherita Pizza', price: 12.99, image: 'https://picsum.photos/600/400?random=2', 'data-ai-hint': 'pizza food' },
    { id: 102, name: 'Pepperoni Pizza', price: 14.99, image: 'https://picsum.photos/600/400?random=11', 'data-ai-hint': 'pizza pepperoni' },
    { id: 103, name: 'Garlic Bread', price: 5.99, image: 'https://picsum.photos/600/400?random=20', 'data-ai-hint': 'bread garlic' },
    { id: 201, name: 'Classic Burger', price: 10.50, image: 'https://picsum.photos/600/400?random=5', 'data-ai-hint': 'burger sandwich' },
    { id: 202, name: 'Cheese Burger', price: 11.50, image: 'https://picsum.photos/600/400?random=22', 'data-ai-hint': 'cheeseburger food' },
    { id: 203, name: 'Fries', price: 4.00, image: 'https://picsum.photos/600/400?random=21', 'data-ai-hint': 'french fries' },
];


export default function RestaurantDetailPage({ params }: { params: { id: string } }) {
  const { cart, addToCart, decreaseQuantity } = useCart();
  const id = parseInt(params.id, 10);
  const restaurant = restaurants.find((r) => r.id === id);

  if (!restaurant) {
    notFound();
  }
  
  const relatedRestaurants = restaurants
    .filter((r) => r.cuisine === restaurant.cuisine && r.id !== restaurant.id)
    .slice(0, 4);

  // We are using mock food items, so there's no cart logic for now.
  // This can be built out later.

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12">
        <div className="md:col-span-3 rounded-lg overflow-hidden shadow-lg h-96">
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            className="object-cover w-full h-full"
            data-ai-hint={restaurant['data-ai-hint']}
          />
        </div>
        <div className="md:col-span-2 flex flex-col justify-center">
          <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">{restaurant.name}</h1>
          <p className="text-lg text-muted-foreground mb-4">{restaurant.cuisine}</p>
           <div className="flex items-center gap-6 mb-6 text-muted-foreground">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="font-bold text-foreground text-lg">{restaurant.rating.toFixed(1)}</span>
                 <span className="text-sm">(500+ ratings)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-5 h-5" />
                <span className="text-lg">{restaurant.deliveryTime}</span>
              </div>
          </div>
          
          <p className="text-muted-foreground mb-6">
            Enjoy delicious {restaurant.cuisine.toLowerCase()} food from {restaurant.name}. 
            We are committed to serving high-quality dishes made with the freshest ingredients.
          </p>
          
          <div className="text-sm text-muted-foreground">
            <span className="font-semibold">Price Range:</span> {restaurant.priceRange}
          </div>
        </div>
      </div>
       <div className="mt-16">
          <h2 className="text-2xl font-bold font-headline mb-6">Menu</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockFoodItems.filter(item => item.id.toString().startsWith(params.id)).map(item => (
                 <div key={item.id} className="border rounded-lg p-4 flex items-center gap-4">
                    <Image src={item.image} alt={item.name} width={80} height={80} className="rounded-md object-cover" data-ai-hint={item['data-ai-hint']} />
                    <div className="flex-grow">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-muted-foreground">${item.price.toFixed(2)}</p>
                    </div>
                    <Button variant="outline" size="sm">Add</Button>
                </div>
            ))}
           </div>
        </div>
      
      {relatedRestaurants.length > 0 && (
        <div className="mt-16">
          <Separator className="my-8" />
          <h2 className="text-2xl font-bold font-headline mb-6">Similar Restaurants</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedRestaurants.map(r => <RestaurantCard key={r.id} restaurant={r} />)}
          </div>
        </div>
      )}
    </div>
  );
}
