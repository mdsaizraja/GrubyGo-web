'use client';

import { products } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/cart-context';
import { ShoppingCart, Minus, Plus } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { Separator } from '@/components/ui/separator';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const { cart, addToCart, decreaseQuantity } = useCart();
  const id = parseInt(params.id, 10);
  const product = products.find((p) => p.id === id);

  if (!product) {
    notFound();
  }
  
  const cartItem = cart.find((item) => item.product.id === product.id);
  const quantity = cartItem?.quantity || 0;
  
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
        <div className="rounded-lg overflow-hidden shadow-lg">
          <Image
            src={product.image}
            alt={product.name}
            width={600}
            height={600}
            className="object-cover w-full h-full"
            data-ai-hint={product['data-ai-hint']}
          />
        </div>
        <div className="flex flex-col justify-center">
          <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">{product.name}</h1>
          <p className="text-lg text-muted-foreground mb-4">{product.shop}</p>
          <p className="text-3xl font-bold text-primary mb-6">${product.price.toFixed(2)}</p>
          
          <p className="text-muted-foreground mb-6">
            This is a high-quality {product.name.toLowerCase()} from {product.shop}. 
            Perfect for your needs, whether you're looking for fresh ingredients, a quick meal, or health essentials. 
            We ensure the best quality and fastest delivery.
          </p>
          
          <div className="flex items-center gap-4 mb-6">
            {quantity === 0 ? (
              <Button size="lg" className="flex-grow" onClick={() => addToCart(product)}>
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
            ) : (
              <div className="flex items-center gap-2 border rounded-md p-1">
                <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={() => decreaseQuantity(product.id)}>
                  <Minus className="h-5 w-5" />
                </Button>
                <span className="text-lg font-bold w-8 text-center">{quantity}</span>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={() => addToCart(product)}>
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
            )}
            <Button size="lg" variant="outline" className="flex-grow">
              Buy Now
            </Button>
          </div>
          
          <div className="text-sm text-muted-foreground">
            <span className="font-semibold">Category:</span> {product.category}
          </div>
        </div>
      </div>
      
      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <Separator className="my-8" />
          <h2 className="text-2xl font-bold font-headline mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
