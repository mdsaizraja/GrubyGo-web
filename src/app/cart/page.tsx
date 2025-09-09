
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/contexts/cart-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Minus, Plus, ShoppingBag, ArrowLeft, Clock, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useEffect, useState, useMemo } from 'react';
import { getSellerData, type SellerData, type FoodProduct } from '@/lib/firestore';
import { useLocation } from '@/hooks/use-location';
import { haversineDistance } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, totalPrice, cartCount } = useCart();
  const { location } = useLocation();
  const router = useRouter();
  const [sellerData, setSellerData] = useState<Map<string, SellerData | null>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSellers = async () => {
      setIsLoading(true);
      const uniqueSellerIds = [...new Set(cartItems.map(item => item.product.sellerUid))];
      const sellerPromises = uniqueSellerIds.map(id => getSellerData(id));
      
      try {
          const results = await Promise.all(sellerPromises);
          const newSellerData = new Map<string, SellerData | null>();
          uniqueSellerIds.forEach((id, index) => {
              newSellerData.set(id, results[index]);
          });
          setSellerData(newSellerData);
      } catch(e) {
        console.error("Failed to fetch seller data for cart", e);
      } finally {
        setIsLoading(false);
      }
    };

    if (cartItems.length > 0) {
      fetchSellers();
    } else {
        setIsLoading(false);
    }
  }, [cartItems]);

  const deliveryTimeDetails = useMemo(() => {
    if (!location || cartItems.length === 0 || sellerData.size === 0) {
      return { travelTime: 0, makingTime: 0, totalTime: 'N/A' };
    }

    let maxDistance = 0;
    cartItems.forEach(item => {
        const seller = sellerData.get(item.product.sellerUid);
        if (seller?.latitude && seller?.longitude) {
            const distance = haversineDistance(location, { latitude: seller.latitude, longitude: seller.longitude });
            if (distance > maxDistance) {
                maxDistance = distance;
            }
        }
    });

    const foodItems = cartItems
        .map(item => item.product)
        .filter(p => p.category === 'food') as FoodProduct[];
    
    const maxMakingTime = foodItems.reduce((max, item) => Math.max(max, item.makingTime || 0), 0);
    
    // Assuming an average speed of 20 km/h (3 mins per km) for urban delivery
    const travelTime = Math.round(maxDistance * 3);
    
    const totalTime = travelTime + maxMakingTime;

    return {
        travelTime,
        makingTime: maxMakingTime,
        totalTime: `${totalTime}-${totalTime + 10} min` // Adding a 10-min buffer
    };

  }, [location, cartItems, sellerData]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(price);
  }
  
  const handleCheckout = () => {
    router.push('/checkout');
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
        <main className="flex-grow container mx-auto px-4 sm:px-6 py-8">
            <div className="mb-6">
                <Link href="/dashboard">
                    <Button variant="outline">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Continue Shopping
                    </Button>
                </Link>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-6">
                    {cartItems.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <Clock className="h-6 w-6"/>
                                    Delivery Details
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                { isLoading ? (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Loader2 className="h-4 w-4 animate-spin"/>
                                        <span>Calculating delivery time...</span>
                                    </div>
                                ) : (
                                    <div>
                                        <p className="font-bold text-lg">Estimated Delivery Time: {deliveryTimeDetails.totalTime}</p>
                                        <p className="text-sm text-muted-foreground mt-1">Based on your location and items in the cart.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <ShoppingBag className="h-6 w-6" />
                                Your Shopping Cart ({cartCount} items)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {cartItems.length === 0 ? (
                                <div className="text-center py-16">
                                    <p className="text-xl font-medium">Your cart is empty.</p>
                                    <p className="text-muted-foreground mt-2">Looks like you haven't added anything yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {cartItems.map(item => (
                                        <div key={item.product.id} className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border rounded-lg">
                                            <div className="flex items-center gap-4 w-full sm:w-auto">
                                                <Image
                                                    src={item.product.productImage}
                                                    alt={item.product.productName}
                                                    width={80}
                                                    height={80}
                                                    className="rounded-md object-cover aspect-square"
                                                />
                                                <div className="flex-grow">
                                                    <p className="font-semibold">{item.product.productName}</p>
                                                    <p className="text-sm text-muted-foreground">{formatPrice(item.product.price)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-1 border rounded-md">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                                                        <Minus className="h-4 w-4" />
                                                    </Button>
                                                    <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                                                        <Plus className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="text-right mt-4">
                                        <Button variant="outline" onClick={clearCart}>Clear Cart</Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-1 sticky top-24">
                     <Card>
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>{formatPrice(totalPrice)}</span>
                             </div>
                              <div className="flex justify-between text-muted-foreground">
                                <span>Delivery Fee</span>
                                <span>{formatPrice(totalPrice > 0 ? 40 : 0)}</span>
                             </div>
                             <div className="flex justify-between text-muted-foreground">
                                <span>Platform Fee</span>
                                <span>{formatPrice(totalPrice > 0 ? 5 : 0)}</span>
                             </div>
                             <Separator />
                             <div className="flex justify-between font-bold text-lg">
                                <span>To Pay</span>
                                <span>{formatPrice(totalPrice > 0 ? totalPrice + 45 : 0)}</span>
                             </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" disabled={cartItems.length === 0} onClick={handleCheckout}>
                                Proceed to Checkout
                            </Button>
                        </CardFooter>
                     </Card>
                </div>
            </div>
        </main>
    </div>
  )
}
