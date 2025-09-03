
'use client';

import { MapPin, Clock } from 'lucide-react';

export function DeliveryInfo() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <div className='flex items-center gap-1'>
        <MapPin className="h-4 w-4 text-primary" />
        <span className="font-medium text-foreground">Deliver to: Home</span>
      </div>
      <div className='flex items-center gap-1'>
        <Clock className="h-4 w-4 text-primary" />
        <span className="font-bold text-foreground text-base">15-20 mins</span>
      </div>
    </div>
  );
}
