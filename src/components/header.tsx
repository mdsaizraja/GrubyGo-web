
'use client';

import Link from 'next/link';
import { MapPin, Search, User, LogOut, Settings, ShoppingBag } from 'lucide-react';
import Logo from './logo';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from '@/hooks/use-location';
import { useCart } from '@/contexts/cart-context';
import { Badge } from './ui/badge';

export default function Header() {
  const { user, logout } = useAuth();
  const { location, address, requestLocation } = useLocation();
  const { cartCount } = useCart();

  return (
    <header className="w-full bg-background border-b border-border shadow-sm sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          
          <div className="flex items-center gap-x-4 md:gap-x-8">
             <Link href="/dashboard" passHref>
                <div className="cursor-pointer">
                  <Logo />
                </div>
              </Link>
              <div className="hidden md:flex flex-col items-start cursor-pointer" onClick={requestLocation}>
                  <span className="font-semibold text-primary text-sm">Delivery in 10 mins</span>
                  <div className="flex items-center text-sm text-muted-foreground hover:text-foreground">
                    <span className="truncate max-w-60">{address || 'Current Location'}</span>
                    <MapPin className="h-4 w-4 ml-1 flex-shrink-0" />
                  </div>
              </div>
          </div>
          
          <div className="flex items-center gap-2">
             <div className="md:hidden flex flex-col items-end cursor-pointer" onClick={requestLocation}>
                  <span className="font-semibold text-primary text-xs">Delivery to</span>
                  <div className="flex items-center text-xs text-muted-foreground hover:text-foreground">
                    <span className="truncate max-w-32 text-right">{address || 'Select...'}</span>
                    <MapPin className="h-3 w-3 ml-1 flex-shrink-0" />
                  </div>
              </div>
              <Link href="/cart">
                <Button variant="ghost" className="relative h-9 w-9 md:h-10 md:w-10 rounded-full">
                    <ShoppingBag className="h-5 w-5" />
                    {cartCount > 0 && (
                        <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 text-xs p-0 flex items-center justify-center">
                            {cartCount}
                        </Badge>
                    )}
                </Button>
              </Link>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 md:h-10 md:w-10 rounded-full">
                  <Avatar className="h-9 w-9 md:h-10 md:w-10 border">
                    {user?.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName ?? 'User'} />}
                    <AvatarFallback>
                      <User className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">My Account</p>
                    {user?.email && (
                       <p className="text-xs leading-none text-muted-foreground break-all">
                        {user.email}
                      </p>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                 <DropdownMenuItem>
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  <span>Orders</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        <div className="flex items-center pb-4">
          <div className="w-full relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search restaurants, cuisines..."
              className="w-full pl-10 h-10 md:h-11 text-base md:text-sm rounded-lg border-2 border-muted-foreground/20 focus:border-primary"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
