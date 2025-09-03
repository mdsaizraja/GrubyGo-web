

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, Search, User, ShoppingCart, LayoutDashboard, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCart } from '@/context/cart-context';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function Header() {
  const [isMenuOpen, setMenuOpen] = useState(false);
  const { cart } = useCart();
  const loggedIn = false; // Simulating a logged-out user
  const isSeller = false; // Simulating a seller user
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);

  const navLinks = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost">
          For Partners
          <ChevronDown className="ml-1 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href="/seller-onboarding">Become a Seller</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/delivery-partner">Join for Delivery</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  
   const mobileNavLinks = (
    <>
      <Button variant="ghost" asChild className="w-full justify-start">
        <Link href="/seller-onboarding">Become a Seller</Link>
      </Button>
      <Button variant="ghost" asChild className="w-full justify-start">
        <Link href="/delivery-partner">Join for Delivery</Link>
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-6">
          <Logo />
        </div>

        <div className="hidden md:flex flex-1 items-center justify-center gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search products, food, or pharmacy..." className="pl-10" />
          </div>
          {loggedIn ? null : (
             <div className="hidden lg:flex items-center gap-2">{navLinks}</div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {loggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src="https://picsum.photos/100/100?random=50" alt="User Avatar" />
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/orders">Orders</Link>
                </DropdownMenuItem>
                {isSeller && (
                  <DropdownMenuItem asChild>
                    <Link href="/seller/dashboard">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Seller Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href="/cart" className="flex items-center justify-between w-full">
                    <span>Cart</span>
                    <Badge variant="secondary" className="ml-2">{itemCount}</Badge>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Sign Out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
               {navLinks}
              <Button variant="outline" asChild>
                <Link href="/auth/sign-in">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/sign-up">Sign Up</Link>
              </Button>
            </div>
          )}
          {!loggedIn && (
            <Sheet open={isMenuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild className={cn("md:hidden", { 'hidden': loggedIn })}>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px]">
                <div className="p-4">
                  <div className="mb-6">
                    <Logo />
                  </div>
                  <div className="flex flex-col gap-4">
                    {loggedIn ? null : mobileNavLinks}
                    {!loggedIn && (
                      <div className="sm:hidden flex flex-col gap-4 pt-4 border-t">
                         <Button variant="outline" asChild>
                            <Link href="/auth/sign-in">Sign In</Link>
                          </Button>
                          <Button asChild>
                            <Link href="/auth/sign-up">Sign Up</Link>
                          </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}
