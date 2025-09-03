import Link from 'next/link';
import { Rocket } from 'lucide-react';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="GrubyGo home">
      <Rocket className="h-7 w-7 text-primary" />
      <span className="text-2xl font-bold text-foreground font-headline">GrubyGo</span>
    </Link>
  );
}
