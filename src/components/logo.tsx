
'use client';

import Link from 'next/link';
import { Rocket } from 'lucide-react';
import { useState, useRef } from 'react';
import { useEasterEgg } from '@/context/easter-egg-context';

export function Logo() {
  const { showPrompt } = useEasterEgg();
  const [clickCount, setClickCount] = useState(0);
  const lastClickTime = useRef(0);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault(); 
    
    const now = Date.now();
    
    if (now - lastClickTime.current < 500) { // 500ms between clicks
      setClickCount(prev => prev + 1);
    } else {
      setClickCount(1);
    }
    
    lastClickTime.current = now;

    if (clickCount >= 9) {
      showPrompt();
      setClickCount(0);
    }
  };


  return (
    <Link 
      href="/" 
      className="flex items-center gap-2" 
      aria-label="GrubyGo home"
      onClick={handleClick}
      onDoubleClick={(e) => e.preventDefault()} // Prevents selection
    >
      <Rocket className="h-7 w-7 text-primary" />
      <span className="text-2xl font-bold text-foreground font-headline">GrubyGo</span>
    </Link>
  );
}
