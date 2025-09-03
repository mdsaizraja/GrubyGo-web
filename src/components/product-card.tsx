import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import type { Product } from '@/lib/data';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-105">
      <CardHeader className="p-0">
        <Image
          src={product.image}
          alt={product.name}
          width={400}
          height={300}
          className="object-cover w-full h-48"
          data-ai-hint={product['data-ai-hint']}
        />
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="text-lg font-headline truncate mb-1">{product.name}</CardTitle>
        <p className="text-sm text-muted-foreground">{product.shop}</p>
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 pt-0">
        <p className="text-lg font-semibold">${product.price.toFixed(2)}</p>
        <Button size="sm" variant="outline">
          <Plus className="mr-2 h-4 w-4" /> Add
        </Button>
      </CardFooter>
    </Card>
  );
}
