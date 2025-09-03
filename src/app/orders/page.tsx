
'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Package, Star, ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const orders = [
  {
    id: 'ORDER-8921',
    date: 'June 23, 2024',
    status: 'Delivered',
    total: 28.27,
    items: [
      { name: 'Organic Bananas', image: 'https://picsum.photos/400/300?random=1', quantity: 2, 'data-ai-hint': 'fruit banana' },
      { name: 'Margherita Pizza', image: 'https://picsum.photos/400/300?random=2', quantity: 1, 'data-ai-hint': 'pizza food' },
    ],
  },
  {
    id: 'ORDER-8920',
    date: 'June 21, 2024',
    status: 'Delivered',
    total: 19.48,
    items: [
      { name: 'Pain Reliever (Aspirin)', image: 'https://picsum.photos/400/300?random=3', quantity: 1, 'data-ai-hint': 'medicine pharmacy' },
      { name: 'Whole Wheat Bread', image: 'https://picsum.photos/400/300?random=4', quantity: 1, 'data-ai-hint': 'bread bakery' },
    ],
  },
    {
    id: 'ORDER-8919',
    date: 'June 20, 2024',
    status: 'Processing',
    total: 32.50,
    items: [
      { name: 'Chicken Burger', image: 'https://picsum.photos/400/300?random=5', quantity: 2, 'data-ai-hint': 'burger sandwich' },
      { name: 'Fresh Orange Juice', image: 'https://picsum.photos/400/300?random=7', quantity: 1, 'data-ai-hint': 'juice orange' },
    ],
  },
];

const StarRating = ({ rating, onRatingChange }: { rating: number, onRatingChange: (rating: number) => void }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onClick={() => onRatingChange(star)} className="focus:outline-none">
          <Star
            className={cn(
              'h-6 w-6 transition-colors',
              star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'
            )}
          />
        </button>
      ))}
    </div>
  );
}

const OrderItem = ({order}: {order: (typeof orders)[0]}) => (
  <div className="w-full border-b">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center py-4">
        <div className="mb-2 sm:mb-0 text-left">
          <h3 className="text-lg font-bold">{order.id}</h3>
          <p className="text-sm text-muted-foreground">{order.date}</p>
        </div>
        <div className="flex items-center gap-4">
            <p className="text-lg font-semibold">${order.total.toFixed(2)}</p>
          <Badge
            variant={order.status === 'Delivered' ? 'default' : 'secondary'}
            className={cn(
              'transition-colors',
              order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
            )}
          >
            {order.status}
          </Badge>
        </div>
      </div>
  </div>
);


export default function OrdersPage() {
  const [ratings, setRatings] = useState<Record<string, number>>({});
  
  const handleRatingChange = (orderId: string, rating: number) => {
    setRatings(prev => ({ ...prev, [orderId]: rating }));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center gap-2">
            <Package />
            My Orders
          </CardTitle>
          <CardDescription>Check the status of your recent orders and leave a rating for delivered ones.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion 
            type="single" 
            collapsible 
            className="w-full"
          >
            {orders.map((order) =>
              order.status === 'Delivered' ? (
                <AccordionItem key={order.id} value={order.id}>
                  <AccordionTrigger>
                    <div className="w-full">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                        <div className="mb-2 sm:mb-0 text-left">
                          <h3 className="text-lg font-bold">{order.id}</h3>
                          <p className="text-sm text-muted-foreground">{order.date}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="text-lg font-semibold">${order.total.toFixed(2)}</p>
                          <Badge
                            variant="default"
                            className="bg-green-100 text-green-800"
                          >
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-4">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={64}
                            height={64}
                            className="rounded-md object-cover border"
                            data-ai-hint={item['data-ai-hint']}
                          />
                          <div className="flex-grow">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                          </div>
                        </div>
                      ))}
                      <Separator className="my-4" />
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                          <h4 className="font-semibold">Rate this Order</h4>
                          <p className="text-sm text-muted-foreground">Your feedback helps us improve.</p>
                        </div>
                        <StarRating rating={ratings[order.id] || 0} onRatingChange={(rating) => handleRatingChange(order.id, rating)} />
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ) : (
                <OrderItem key={order.id} order={order} />
              )
            )}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
