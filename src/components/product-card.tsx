'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Minus } from 'lucide-react';
import type { Product } from '@/lib/data';
import { useCart } from '@/context/cart-context';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { MouseEvent } from 'react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { cart, addToCart, decreaseQuantity } = useCart();
  const cartItem = cart.find((item) => item.product.id === product.id);
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    addToCart(product);
  };

  const handleDecreaseQuantity = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    decreaseQuantity(product.id);
  };


  return (
    <Link href={`/product/${product.id}`} className="block">
      <Card
        className={cn(
          'overflow-hidden transition-all duration-300 h-full flex flex-col group',
          quantity > 0 ? 'border-primary shadow-lg' : 'hover:shadow-lg hover:-translate-y-1'
        )}
      >
        <CardHeader className="p-0">
          <Image
            src={product.image}
            alt={product.name}
            width={400}
            height={300}
            className="object-cover w-full h-24 md:h-32 transition-transform duration-300 group-hover:scale-105"
            data-ai-hint={product['data-ai-hint']}
          />
        </CardHeader>
        <CardContent className="p-2 md:p-3 flex-grow">
          <CardTitle className="text-xs md:text-sm font-headline truncate mb-1" title={product.name}>{product.name}</CardTitle>
          <p className="text-xs text-muted-foreground">{product.shop}</p>
        </CardContent>
        <CardFooter className="flex justify-between items-center p-2 md:p-3 pt-0">
          <p className="text-sm md:text-base font-semibold">${product.price.toFixed(2)}</p>
          {quantity === 0 ? (
            <Button size="xs" variant="outline" className="text-xs p-1 md:px-2 md:py-1 h-auto" onClick={handleAddToCart}>
              <Plus className="mr-1 h-3 w-3" /> Add
            </Button>
          ) : (
            <div className="flex items-center gap-0.5">
              <Button size="icon" variant="ghost" className="h-6 w-6 text-primary" onClick={handleDecreaseQuantity}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="text-sm font-bold w-5 text-center">{quantity}</span>
              <Button size="icon" variant="ghost" className="h-6 w-6 text-primary" onClick={handleAddToCart}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
