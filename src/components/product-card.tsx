
'use client';

import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { type Product, type FoodProduct } from '@/lib/firestore';
import { ShoppingCart, Clock } from 'lucide-react';
import { Badge } from './ui/badge';
import { useEffect, useState } from 'react';

interface ProductCardProps {
  product: Product;
}

const isProductAvailable = (product: FoodProduct, currentTime: Date): { available: boolean; message?: string } => {
    if (product.availabilityType === 'always') {
        return { available: true };
    }

    if (product.availabilityType === 'range' && product.availabilityStartTime && product.availabilityEndTime) {
        const [startHours, startMinutes] = product.availabilityStartTime.split(':').map(Number);
        const [endHours, endMinutes] = product.availabilityEndTime.split(':').map(Number);

        const startTime = new Date(currentTime);
        startTime.setHours(startHours, startMinutes, 0, 0);

        const endTime = new Date(currentTime);
        endTime.setHours(endHours, endMinutes, 0, 0);
        
        const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

        if (currentTime >= startTime && currentTime <= endTime) {
          return { available: true };
        } else if (currentTime < startTime) {
           return { available: false, message: `Available at ${formatTime(startTime)}` };
        } else {
           return { available: false, message: `Not available now` };
        }
    }

    return { available: true }; // Default to available if config is incomplete
};


export default function ProductCard({ product }: ProductCardProps) {
  const [availability, setAvailability] = useState({ available: true, message: '' });
  
  useEffect(() => {
    if (product.category === 'food' && 'availabilityType' in product && product.availabilityType === 'range') {
        const checkAvailability = () => {
            const now = new Date();
            const { available, message } = isProductAvailable(product as FoodProduct, now);
            setAvailability({ available, message: message || '' });
        };

        checkAvailability();
        const interval = setInterval(checkAvailability, 60000); // Check every minute
        return () => clearInterval(interval);
    } else {
        // For non-food items or "always available" items, they are always available.
        setAvailability({ available: true, message: '' });
    }
  }, [product]);


  const getProductSpecifics = () => {
    switch (product.category) {
      case 'food':
        return 'cuisine' in product ? <p className="text-sm text-muted-foreground">{product.cuisine}</p> : null;
      case 'electronics':
        return 'brand' in product ? <p className="text-sm text-muted-foreground">{product.brand}</p> : null;
      case 'grocery':
         return 'unitOfMeasure' in product ? <p className="text-sm text-muted-foreground">Unit: {product.unitOfMeasure}</p> : null;
      case 'pharmacy':
        return (
          'manufacturer' in product && (
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground">{product.manufacturer}</p>
              {product.prescriptionRequired && <Badge variant="destructive" className="text-xs">Rx</Badge>}
            </div>
          )
        )
      default:
        return null;
    }
  }

  return (
    <Card className="w-full overflow-hidden transition-shadow duration-300 hover:shadow-lg flex flex-col h-full group">
        <CardHeader className="p-0 border-b">
             <div className="relative aspect-square w-full">
                <Image
                    src={product.productImage}
                    alt={product.productName}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
            </div>
        </CardHeader>
      <CardContent className="p-4 flex-grow">
        <h3 className="font-semibold text-base leading-tight truncate" title={product.productName}>
          {product.productName}
        </h3>
        {getProductSpecifics()}
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
          {product.shortDescription}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
         <p className="text-lg font-bold">
          ₹{product.price.toFixed(2)}
        </p>
         {availability.available ? (
            <Button size="icon" className="w-10 h-10 shrink-0 md:w-auto md:px-4 md:h-10 transition-all duration-200 ease-in-out md:group-hover:w-auto">
                <ShoppingCart className="h-5 w-5 md:mr-0 md:group-hover:mr-2"/>
                <span className="hidden md:inline-block md:w-0 md:group-hover:w-auto md:opacity-0 md:group-hover:opacity-100 overflow-hidden transition-all duration-200 ease-in-out">
                    Add
                </span>
            </Button>
         ) : (
            <div className="text-right flex flex-col items-end">
                <Button size="icon" disabled className="shrink-0">
                    <Clock className="h-5 w-5" />
                </Button>
                {availability.message && <p className="text-xs text-muted-foreground mt-1">{availability.message}</p>}
            </div>
         )}
      </CardFooter>
    </Card>
  );
}
