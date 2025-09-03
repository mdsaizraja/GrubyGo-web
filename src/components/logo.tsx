import Link from 'next/link';
import { UtensilsCrossed } from 'lucide-react';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="GrubGrab home">
      <UtensilsCrossed className="h-7 w-7 text-primary" />
      <span className="text-2xl font-bold text-foreground font-headline">GrubGrab</span>
    </Link>
  );
}
