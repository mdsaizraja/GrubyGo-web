'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import type { Product } from '@/lib/data';
import { useCart } from '@/context/cart-context';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-105">
      <CardHeader className="p-0">
        <Image
          src={product.image}
          alt={product.name}
          width={400}
          height={300}
          className="object-cover w-full h-24 md:h-32"
          data-ai-hint={product['data-ai-hint']}
        />
      </CardHeader>
      <CardContent className="p-2 md:p-4">
        <CardTitle className="text-xs md:text-base font-headline truncate mb-1">{product.name}</CardTitle>
        <p className="text-xs text-muted-foreground">{product.shop}</p>
      </CardContent>
      <CardFooter className="flex justify-between items-center p-2 md:p-4 pt-0">
        <p className="text-sm md:text-lg font-semibold">${product.price.toFixed(2)}</p>
        <Button size="xs" variant="outline" className="text-xs p-1 md:p-2" onClick={() => addToCart(product)}>
          <Plus className="mr-1 h-3 w-3" /> Add
        </Button>
      </CardFooter>
    </Card>
  );
}
