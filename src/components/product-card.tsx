
'use client';

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { type Product, type FoodProduct, type ElectronicsProduct } from '@/lib/firestore';
import { ShoppingCart, Clock, Minus, Plus } from 'lucide-react';
import { Badge } from './ui/badge';
import { useEffect, useState } from 'react';
import { useCart } from '@/contexts/cart-context';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  disabled?: boolean;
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
           return { available: false, message: `At ${formatTime(startTime)}` };
        } else {
           return { available: false, message: `Unavailable` };
        }
    }

    return { available: true }; // Default to available if config is incomplete
};


export default function ProductCard({ product, disabled = false }: ProductCardProps) {
  const [availability, setAvailability] = useState({ available: true, message: '' });
  const { addToCart, cartItems, updateQuantity } = useCart();
  
  const cartItem = cartItems.find(item => item.product.id === product.id);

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
        setAvailability({ available: true, message: '' });
    }
  }, [product]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 2,
    }).format(price);
  }

  const getProductSpecifics = () => {
    switch (product.category) {
      case 'food':
        return 'cuisine' in product ? <p className="text-xs text-muted-foreground">{product.cuisine}</p> : null;
      case 'electronics':
        const typedProduct = product as ElectronicsProduct;
        return typedProduct.brand ? <p className="text-xs text-muted-foreground">{typedProduct.brand}</p> : null;
      case 'grocery':
         return 'unitOfMeasure' in product ? <p className="text-xs text-muted-foreground">Unit: {product.unitOfMeasure}</p> : null;
      case 'pharmacy':
        return (
          'manufacturer' in product && (
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground">{product.manufacturer}</p>
              {product.prescriptionRequired && <Badge variant="destructive" className="text-xs">Rx</Badge>}
            </div>
          )
        )
      default:
        return null;
    }
  }

  const renderAddToCartButton = () => {
    if (disabled || !availability.available) {
       return (
            <div className="text-right flex flex-col items-end">
                <Button size="xs" disabled className="shrink-0 h-8 w-8">
                    <Clock className="h-4 w-4" />
                </Button>
                {availability.message && <p className="text-[10px] text-muted-foreground mt-1">{availability.message}</p>}
            </div>
        );
    }
    
    if (cartItem) {
        return (
            <div className="flex items-center gap-1">
                 <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => updateQuantity(product.id, cartItem.quantity - 1)}>
                    <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center font-bold">{cartItem.quantity}</span>
                 <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => updateQuantity(product.id, cartItem.quantity + 1)}>
                    <Plus className="h-4 w-4" />
                </Button>
            </div>
        )
    }

    return (
        <Button size="sm" onClick={() => addToCart(product)}>
            <ShoppingCart className="h-4 w-4 md:mr-2"/>
            <span className="hidden md:inline">Add</span>
        </Button>
    )
  }

  return (
    <Card className={cn(
        "w-full overflow-hidden transition-shadow duration-300 hover:shadow-lg flex flex-col h-full",
        disabled && "opacity-50 pointer-events-none bg-muted/40"
    )}>
        <div className="border-b">
             <div className="relative aspect-square w-full">
                <Image
                    src={product.productImage}
                    alt={product.productName}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                />
            </div>
        </div>
      <CardContent className="p-3 md:p-4 flex-grow flex flex-col">
        <div className="flex-grow">
          <h3 className="font-semibold text-sm md:text-base leading-tight truncate" title={product.productName}>
            {product.productName}
          </h3>
          {getProductSpecifics()}
        </div>
        <div className="mt-4 flex justify-between items-center">
          <p className="font-bold text-sm md:text-base">
            ₹{formatPrice(product.price)}
          </p>
          {renderAddToCartButton()}
        </div>
      </CardContent>
    </Card>
  );
}
