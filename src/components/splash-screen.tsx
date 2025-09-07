"use client";

import { Carrot, Pill, UtensilsCrossed } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SplashScreenProps {
  isFinished: boolean;
}

export default function SplashScreen({ isFinished }: SplashScreenProps) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex flex-col items-center justify-center bg-background transition-opacity duration-500',
        isFinished ? 'opacity-0 pointer-events-none' : 'opacity-100'
      )}
    >
      <div className="flex animate-fade-in-scale-up items-center gap-6">
        <Carrot className="h-12 w-12 text-primary" />
        <UtensilsCrossed className="h-12 w-12 text-primary" />
        <Pill className="h-12 w-12 text-primary" />
      </div>
      <div className="mt-8 text-center animate-fade-in-up">
        <p className="text-2xl text-muted-foreground">All go with</p>
        <h1 className="text-5xl font-bold text-primary">GrubyGo</h1>
      </div>
    </div>
  );
}
