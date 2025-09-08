
'use client';

import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { type Product } from '@/lib/firestore';
import { ShoppingCart } from 'lucide-react';
import { Badge } from './ui/badge';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  
  const getProductSpecifics = () => {
    switch (product.category) {
      case 'food':
        return <p className="text-sm text-muted-foreground">{product.cuisine}</p>;
      case 'electronics':
        return <p className="text-sm text-muted-foreground">{product.brand}</p>;
      case 'grocery':
         return <p className="text-sm text-muted-foreground">Unit: {product.unitOfMeasure}</p>;
      case 'pharmacy':
        return (
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">{product.manufacturer}</p>
            {product.prescriptionRequired && <Badge variant="destructive" className="text-xs">Rx</Badge>}
          </div>
        )
      default:
        return null;
    }
  }

  return (
    <Card className="w-full overflow-hidden transition-shadow duration-300 hover:shadow-lg flex flex-col">
        <CardHeader className="p-0">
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
        <h3 className="font-semibold text-lg truncate" title={product.productName}>
          {product.productName}
        </h3>
        {getProductSpecifics()}
        <p className="text-sm text-muted-foreground mt-1 truncate">
          {product.shortDescription}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
         <p className="text-xl font-bold">
          ₹{product.price.toFixed(2)}
        </p>
        <Button size="sm">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add
        </Button>
      </CardFooter>
    </Card>
  );
}
