'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Package } from 'lucide-react';
import Image from 'next/image';

const orders = [
  {
    id: 'ORDER-8921',
    date: 'June 23, 2024',
    status: 'Delivered',
    total: 28.27,
    items: [
      { name: 'Organic Bananas', image: 'https://picsum.photos/400/300?random=1', quantity: 2 },
      { name: 'Margherita Pizza', image: 'https://picsum.photos/400/300?random=2', quantity: 1 },
    ],
  },
  {
    id: 'ORDER-8920',
    date: 'June 21, 2024',
    status: 'Delivered',
    total: 19.48,
    items: [
      { name: 'Pain Reliever (Aspirin)', image: 'https://picsum.photos/400/300?random=3', quantity: 1 },
      { name: 'Whole Wheat Bread', image: 'https://picsum.photos/400/300?random=4', quantity: 1 },
    ],
  },
];

export default function OrdersPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-headline flex items-center gap-2">
            <Package />
            My Orders
          </CardTitle>
          <CardDescription>Check the status of your recent orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {orders.map((order) => (
              <div key={order.id}>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4">
                  <div>
                    <h3 className="text-lg font-bold">{order.id}</h3>
                    <p className="text-sm text-muted-foreground">{order.date}</p>
                  </div>
                  <div className="flex items-center gap-4 mt-2 sm:mt-0">
                     <p className="text-lg font-semibold">${order.total.toFixed(2)}</p>
                    <Badge variant={order.status === 'Delivered' ? 'default' : 'secondary'} className={order.status === 'Delivered' ? 'bg-green-600' : ''}>
                      {order.status}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="rounded-md object-cover"
                      />
                      <div className="flex-grow">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
                 {orders.indexOf(order) < orders.length - 1 && <Separator className="mt-8" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
