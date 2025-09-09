
'use client';

import { type SellerData, type Product, type FoodProduct } from '@/lib/firestore';
import { Card } from './ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import { MapPin, Star, Clock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import Autoplay from 'embla-carousel-autoplay';

interface ShopCardProps {
    seller: SellerData;
    products: Product[];
    distance?: number;
}

export default function ShopCard({ seller, products, distance }: ShopCardProps) {
    const plugin = useRef(
      Autoplay({ delay: 2000, stopOnInteraction: true, playOnInit: false })
    )

    const descriptionText = () => {
        switch (seller.category) {
            case 'food':
                return seller.cuisineType || 'Food';
            case 'grocery':
                return seller.groceryTypes || 'Groceries';
            case 'electronics':
                return seller.electronicsTypes || 'Electronics';
            case 'pharmacy':
                return seller.services || 'Pharmacy';
            default:
                return seller.category;
        }
    }

    const calculateDeliveryTime = () => {
        if (seller.category !== 'food') {
            return '25-30 min';
        }
        const foodProducts = products.filter(p => p.category === 'food') as FoodProduct[];
        if (foodProducts.length === 0) {
            return '25-30 min';
        }

        const totalMakingTime = foodProducts.reduce((sum, p) => sum + (p.makingTime || 0), 0);
        const avgMakingTime = totalMakingTime / foodProducts.length;

        const baseDeliveryTime = 15; // A base time for the delivery partner travel
        const minTime = Math.round(avgMakingTime + baseDeliveryTime - 5);
        const maxTime = Math.round(avgMakingTime + baseDeliveryTime + 5);

        return `${minTime}-${maxTime} min`;
    }

    const productImages = products
        .map(p => p.productImage)
        .filter(Boolean); // Filter out any empty/null image URLs
        
    const handleMouseEnter = () => {
        plugin.current.play();
    }
    
    const handleMouseLeave = () => {
        plugin.current.stop();
        plugin.current.reset();
    }

    return (
        <Link href={`/seller/${seller.uid}`} passHref className="group">
            <Card className="w-full h-56 md:h-64 overflow-hidden rounded-xl shadow-lg duration-300 ease-in-out">
                <div className="relative w-full h-full">
                    {productImages.length > 0 ? (
                        <Carousel
                            className="w-full h-full"
                            opts={{ loop: true }}
                            plugins={[plugin.current]}
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                        >
                            <CarouselContent>
                                {productImages.map((src, index) => (
                                    <CarouselItem key={index}>
                                        <div className="relative w-full h-56 md:h-64">
                                            <Image
                                                src={src}
                                                alt={`${seller.shopName} product ${index + 1}`}
                                                fill
                                                className="object-cover duration-500 ease-in-out group-hover:scale-110"
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                        </Carousel>
                    ) : (
                         <div className="relative w-full h-56 md:h-64 bg-muted">
                            <Image
                                src={`https://picsum.photos/600/400?grayscale&blur=2&random=${seller.uid}`}
                                alt={`${seller.shopName} placeholder`}
                                fill
                                className="object-cover group-hover:scale-110 duration-500 ease-in-out"
                                data-ai-hint="restaurant interior"
                            />
                        </div>
                    )}

                    {/* Content Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/70 text-white">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold truncate">{seller.shopName}</h3>
                                <p className="text-sm text-white/90 capitalize truncate">{descriptionText()}</p>
                                 {distance !== undefined && (
                                    <div className="flex items-center gap-1 text-xs mt-3">
                                        <MapPin className="h-3 w-3" />
                                        <span>{distance.toFixed(1)} km</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                                <div className="flex items-center gap-1 bg-green-700/80 px-1.5 py-0.5 rounded-md text-xs">
                                    <Star className="h-2.5 w-2.5" />
                                    <span className="font-medium">{seller.rating || 4.2}</span>
                                </div>
                                <div className="flex items-center gap-1 text-xs font-medium">
                                    <Clock className="h-3 w-3" />
                                    <span>{calculateDeliveryTime()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </Link>
    )
}
