
'use client';

import Link from 'next/link';
import { MapPin, Search, User, LogOut, Settings, History, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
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

export default function Header() {
  const { user, logout } = useAuth();
  const { address, pincode, requestLocation, isServiceable, loading } = useLocation();

  const renderServiceabilityStatus = () => {
    if (loading || isServiceable === null) return null;
    
    if (isServiceable) {
        return <CheckCircle2 className="h-4 w-4 ml-1.5 text-green-500 flex-shrink-0" />;
    } else {
        return <XCircle className="h-4 w-4 ml-1.5 text-red-500 flex-shrink-0" />;
    }
  }
  
  const getAddressText = () => {
    if (loading) return "Loading location...";
    if (address && pincode) return `${address}`;
    if (address && !pincode) return `${address} (Set Pincode)`;
    if (pincode) return `Pincode: ${pincode}`;
    return "Select Location";
  }

  return (
    <header className="w-full bg-background border-b border-border shadow-sm sticky top-0 z-40">
       {isServiceable === false && (
         <div className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 p-2 text-center text-sm flex items-center justify-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            <span>Service is unavailable in your current location.</span>
          </div>
        )}
      <div className="container mx-auto px-4 sm:px-6 py-4">
        {/* Top Bar for Logo and User Profile */}
        <div className="flex items-center justify-between mb-4">
          <Link href="/dashboard" passHref>
            <div className="cursor-pointer">
              <Logo />
            </div>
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
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
               <DropdownMenuItem asChild>
                  <Link href="/orders">
                    <History className="mr-2 h-4 w-4" />
                    <span>Orders</span>
                  </Link>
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

        {/* Location and Search Bar */}
        <div className="space-y-3">
          <div className="flex items-center cursor-pointer" onClick={requestLocation}>
            <MapPin className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
            <div>
              <p className="font-semibold text-primary text-sm leading-tight">
                Delivery to {pincode && ` - ${pincode}`}
              </p>
              <p className="text-xs text-muted-foreground leading-tight truncate flex items-center">
                {getAddressText()}
                {renderServiceabilityStatus()}
              </p>
            </div>
          </div>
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
