
'use client';

import { useCart } from '@/context/cart-context';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2, ShoppingCart, CreditCard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

export default function CartPage() {
  const { cart, addToCart, decreaseQuantity, removeFromCart } = useCart();

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const taxes = subtotal * 0.08; // Example 8% tax
  const total = subtotal + taxes;

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <ShoppingCart className="mx-auto h-24 w-24 text-muted-foreground" />
        <h2 className="mt-6 text-2xl font-bold">Your cart is empty</h2>
        <p className="mt-2 text-muted-foreground">Looks like you haven't added anything to your cart yet.</p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-headline mb-8">Your Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {cart.map((item) => (
                  <div key={item.product.id} className="p-4">
                    <div className="flex items-start gap-4">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={80}
                        height={80}
                        className="rounded-md object-cover"
                      />
                      <div className="flex-grow">
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-muted-foreground">${item.product.price.toFixed(2)}</p>
                         <div className="flex sm:hidden items-center gap-2 border rounded-md p-1 mt-2 w-fit">
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => decreaseQuantity(item.product.id)}>
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="text-md font-bold w-6 text-center">{item.quantity}</span>
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => addToCart(item.product)}>
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                      </div>
                      <div className="hidden sm:flex items-center gap-2 border rounded-md p-1">
                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => decreaseQuantity(item.product.id)}>
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="text-md font-bold w-6 text-center">{item.quantity}</span>
                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => addToCart(item.product)}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                         <p className="font-semibold w-20 text-right">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </p>
                        <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive h-6 w-6" onClick={() => removeFromCart(item.product.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <p className="text-muted-foreground">Subtotal</p>
                <p>${subtotal.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-muted-foreground">Taxes</p>
                <p>${taxes.toFixed(2)}</p>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <p>Total</p>
                <p>${total.toFixed(2)}</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button size="lg" className="w-full">
                <CreditCard className="mr-2 h-5 w-5" />
                Proceed to Checkout
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
