

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/contexts/cart-context';
import { useLocation } from '@/hooks/use-location';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, ArrowLeft, CreditCard, Home, User, Phone, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { createOrder, type CheckoutDetails } from '@/lib/firestore';

function FullscreenLoader({ message }: { message: string }) {
    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin" />
                <p className="text-lg text-muted-foreground">{message}</p>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    const { user, loading: authLoading } = useAuth();
    const { cartItems, totalPrice, clearCart, cartCount } = useCart();
    const { address, isServiceable } = useLocation();
    const router = useRouter();
    const { toast } = useToast();

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online'>('cod');
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.push('/login');
                return;
            }
            if (cartCount === 0) {
                toast({ title: "Your cart is empty", description: "Add items to your cart before checking out.", variant: "destructive" });
                router.push('/dashboard');
                return;
            }
            if (isServiceable === false) {
                 toast({ title: "Cannot proceed", description: "Your location is outside our service area.", variant: "destructive" });
                 router.push('/cart');
                return;
            }

            setName(user.displayName || '');
            setPhone(user.phoneNumber ? user.phoneNumber.replace('+91', '') : '');
        }
    }, [user, authLoading, router, cartCount, toast, isServiceable]);


    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(price);
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name || !phone || !address) {
            toast({ title: "Missing Information", description: "Please fill in all the required fields.", variant: "destructive" });
            return;
        }

        if (phone.length !== 10) {
             toast({ title: "Invalid Phone Number", description: "Please enter a valid 10-digit phone number.", variant: "destructive" });
            return;
        }

        setIsPlacingOrder(true);
        
        try {
            const checkoutDetails: CheckoutDetails = {
                customerName: name,
                customerPhone: `+91${phone}`,
                shippingAddress: address,
                paymentMethod,
            };
            
            const orderId = await createOrder(user!.uid, cartItems, checkoutDetails);
            
            clearCart(false); // Clear cart without showing toast, as we navigate away.
            router.push(`/waiting-for-confirmation/${orderId}`);

        } catch (error) {
            console.error("Error placing order: ", error);
            const errorMessage = error instanceof Error ? error.message : "Could not place your order.";
            toast({ title: "Order Failed", description: errorMessage, variant: "destructive" });
            setIsPlacingOrder(false);
        }
    };
    
    if (authLoading || !user || cartCount === 0) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <>
        {isPlacingOrder && <FullscreenLoader message="Placing your order... Please wait." />}
        <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
            <main className="flex-grow container mx-auto px-4 sm:px-6 py-8">
                 <div className="mb-6">
                    <Link href="/cart">
                        <Button variant="outline">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Cart
                        </Button>
                    </Link>
                </div>
                
                <h1 className="text-3xl font-bold tracking-tight mb-8">Checkout</h1>
                
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                             <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <User className="h-6 w-6"/>
                                    Contact Information
                                </CardTitle>
                            </CardHeader>
                             <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input id="name" value={name} onChange={e => setName(e.target.value)} required/>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                     <div className="flex items-center rounded-md border border-input focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                                        <Phone className="h-4 w-4 text-muted-foreground mx-3" />
                                        <span className="pr-2 text-sm text-muted-foreground border-r">+91</span>
                                        <Input
                                          id="phone"
                                          type="tel"
                                          value={phone}
                                          onChange={(e) => {
                                            const numericValue = e.target.value.replace(/\D/g, '');
                                            if (numericValue.length <= 10) {
                                              setPhone(numericValue);
                                            }
                                          }}
                                          required
                                          className="pl-4 w-full h-auto py-2 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0"
                                          maxLength={10}
                                        />
                                    </div>
                                </div>
                             </CardContent>
                        </Card>
                        
                        <Card>
                             <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <Home className="h-6 w-6"/>
                                    Shipping Address
                                </CardTitle>
                            </CardHeader>
                             <CardContent>
                                <div className="p-4 bg-muted/50 rounded-lg border">
                                    <p className="font-medium">{address || 'No address selected'}</p>
                                    <p className="text-sm text-muted-foreground">This address was automatically selected from your location settings.</p>
                                </div>
                             </CardContent>
                        </Card>
                        
                        <Card>
                             <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <CreditCard className="h-6 w-6"/>
                                    Payment Method
                                </CardTitle>
                                <CardDescription>Select how you'd like to pay for your order.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <RadioGroup value={paymentMethod} onValueChange={(val: 'cod' | 'online') => setPaymentMethod(val)}>
                                    <Label htmlFor="cod" className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-muted/50 has-[:checked]:bg-primary/10 has-[:checked]:border-primary transition-all">
                                        <RadioGroupItem value="cod" id="cod" />
                                        <Wallet className="h-6 w-6 text-primary" />
                                        <div>
                                            <p className="font-semibold">Cash on Delivery</p>
                                            <p className="text-sm text-muted-foreground">Pay with cash when your order arrives.</p>
                                        </div>
                                    </Label>
                                     <Label htmlFor="online" className="flex items-center gap-4 p-4 border rounded-lg cursor-not-allowed opacity-50">
                                        <RadioGroupItem value="online" id="online" disabled />
                                         <CreditCard className="h-6 w-6" />
                                        <div>
                                            <p className="font-semibold">Pay Online</p>
                                            <p className="text-sm text-muted-foreground">Pay with UPI, Card, Netbanking (Coming Soon).</p>
                                        </div>
                                    </Label>
                                </RadioGroup>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-1 sticky top-24">
                        <Card>
                            <CardHeader>
                                <CardTitle>Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="max-h-60 overflow-y-auto space-y-3 pr-2">
                                     {cartItems.map(item => (
                                        <div key={item.product.id} className="flex justify-between items-center text-sm">
                                            <span className="truncate flex-1 pr-2">{item.product.productName} (x{item.quantity})</span>
                                            <span className="font-medium whitespace-nowrap">{formatPrice(item.product.price * item.quantity)}</span>
                                        </div>
                                     ))}
                                </div>
                                <Separator />
                                <div className="flex justify-between text-sm">
                                    <span>Subtotal</span>
                                    <span>{formatPrice(totalPrice)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>Delivery Fee</span>
                                    <span>{formatPrice(totalPrice > 0 ? 40 : 0)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>Platform Fee</span>
                                    <span>{formatPrice(totalPrice > 0 ? 5 : 0)}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-bold text-lg">
                                    <span>To Pay</span>
                                    <span>{formatPrice(totalPrice > 0 ? totalPrice + 45 : 0)}</span>
                                </div>
                            </CardContent>
                        </Card>
                        <Button type="submit" className="w-full mt-6" disabled={isPlacingOrder}>
                           {isPlacingOrder ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Place Order
                        </Button>
                    </div>
                </form>
            </main>
        </div>
        </>
    );
}
