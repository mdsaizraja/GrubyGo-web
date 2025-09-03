
'use client';

import { useCart } from '@/context/cart-context';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';

export function FloatingCart() {
  const { cart } = useCart();
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // We need to find the footer element in the DOM to observe it.
    footerRef.current = document.querySelector('footer');

    if (!footerRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // If the footer is intersecting (visible), hide the cart button.
        setIsVisible(!entry.isIntersecting);
      },
      {
        // The rootMargin is a key part. A negative top margin means the
        // intersection will trigger when the footer is X pixels *before*
        // it enters the viewport. This gives a smoother transition.
        rootMargin: '-80px 0px 0px 0px',
        threshold: 0,
      }
    );

    observer.observe(footerRef.current);

    return () => {
      if (footerRef.current) {
        observer.unobserve(footerRef.current);
      }
    };
  }, []);

  const shouldBeVisible = itemCount > 0 && isVisible;
  
  if (pathname === '/' || pathname === '/cart') {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed bottom-6 right-6 z-50 transition-transform duration-500 ease-in-out',
        shouldBeVisible ? 'translate-y-0' : 'translate-y-28'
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
