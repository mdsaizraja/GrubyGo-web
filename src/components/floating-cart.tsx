
'use client';

import { useCart } from '@/context/cart-context';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

export function FloatingCart() {
  const { cart } = useCart();
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const pathname = usePathname();

  if (pathname === '/cart') {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed bottom-6 right-6 z-50 transition-transform duration-300 ease-in-out',
        itemCount > 0 ? 'translate-y-0' : 'translate-y-24'
      )}
    >
      <Link href="/cart">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90">
          <ShoppingCart className="h-7 w-7" />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">
              {itemCount}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
}
