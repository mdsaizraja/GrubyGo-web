
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/contexts/cart-context';
import { Badge } from './ui/badge';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';

export default function FloatingCartButton() {
  const { cartCount } = useCart();
  const { user, userType } = useAuth();
  const pathname = usePathname();
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (cartCount > 0) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 500); // Duration of the pulse animation
      return () => clearTimeout(timer);
    }
  }, [cartCount]);

  // Hide if not a logged-in customer
  if (!user || userType !== 'customer') {
    return null;
  }

  // Hide on cart/checkout pages, or if cart is empty
  if (cartCount === 0 || pathname === '/cart' || pathname === '/checkout') {
    return null;
  }

  return (
    <Link href="/cart">
      <div
        className={cn(
          'fixed bottom-8 right-8 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 ease-in-out hover:scale-110 animate-bounce-in',
          isAnimating && 'animate-pulse-strong'
        )}
      >
        <ShoppingBag className="h-8 w-8" />
        {cartCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary-foreground p-0 text-xs"
          >
            {cartCount}
          </Badge>
        )}
      </div>
    </Link>
  );
}
