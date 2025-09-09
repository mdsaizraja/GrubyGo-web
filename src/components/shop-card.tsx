
'use client';

import { type SellerData, type Product } from '@/lib/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import ProductCard from './product-card';
import { MapPin, Loader2 } from 'lucide-react';

interface ShopCardProps {
    seller: SellerData;
    products: Product[];
    distance?: number;
}

export default function ShopCard({ seller, products, distance }: ShopCardProps) {
    const descriptionText = () => {
        switch (seller.category) {
            case 'food':
                return seller.cuisineType;
            case 'grocery':
                return seller.groceryTypes;
            case 'electronics':
                return seller.electronicsTypes;
            default:
                return seller.category;
        }
    }

    return (
        <Card className="w-full overflow-hidden">
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
                    <div>
                        <CardTitle className="text-xl">{seller.shopName}</CardTitle>
                        <CardDescription className="capitalize">{descriptionText()}</CardDescription>
                    </div>
                    {distance !== undefined && (
                         <div className="flex items-center text-sm text-muted-foreground shrink-0">
                            <MapPin className="h-4 w-4 mr-2" />
                            <span>{distance.toFixed(1)} km away</span>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                {products.length > 0 ? (
                <Carousel
                    opts={{
                    align: "start",
                    loop: products.length > 5,
                    }}
                    className="w-full"
                >
                    <CarouselContent className="-ml-4">
                    {products.map((product) => (
                        <CarouselItem key={product.id} className="pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
                            <ProductCard product={product} />
                        </CarouselItem>
                    ))}
                    </CarouselContent>
                    <CarouselPrevious className="hidden sm:flex" />
                    <CarouselNext className="hidden sm:flex" />
                </Carousel>
                ) : (
                    <div className="text-center py-8 text-muted-foreground">
                       <Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" />
                       <p>Loading products...</p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
