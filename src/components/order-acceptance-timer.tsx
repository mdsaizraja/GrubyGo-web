
'use client';

import { useState, useEffect } from 'react';
import { Timestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';

interface OrderAcceptanceTimerProps {
  orderDate: Timestamp;
  expirySeconds?: number;
  children?: React.ReactNode;
}

export default function OrderAcceptanceTimer({ orderDate, expirySeconds = 60, children }: OrderAcceptanceTimerProps) {
  const [timeLeft, setTimeLeft] = useState(expirySeconds);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = Timestamp.now().seconds;
      const created = orderDate.seconds;
      const elapsed = now - created;
      const remaining = Math.max(0, expirySeconds - elapsed);
      return remaining;
    };
    
    setTimeLeft(calculateTimeLeft());

    const intervalId = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(intervalId);
  }, [orderDate, expirySeconds]);

  const getTimerColor = () => {
    if (timeLeft > 30) return 'bg-green-500 hover:bg-green-600';
    if (timeLeft > 10) return 'bg-yellow-500 hover:bg-yellow-600';
    return 'bg-red-500 hover:bg-red-600';
  };
  
  if (timeLeft <= 0) {
      return (
        <div className="flex flex-col items-center gap-2">
            <Badge variant="destructive">Expired</Badge>
        </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
        {children}
        <Badge variant="secondary" className={cn("w-20 justify-center transition-colors", getTimerColor(), "text-white")}>
           {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{Math.floor(timeLeft % 60).toString().padStart(2, '0')}
        </Badge>
    </div>
  );
}
