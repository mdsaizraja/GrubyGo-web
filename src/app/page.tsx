import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <section className="mb-12 text-center">
        <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight mb-4">
          Your daily essentials, delivered.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
          From fresh groceries and delicious meals to pharmacy needs, GrubyGo brings everything you need right to your doorstep, fast.
        </p>
        <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Link href="/dashboard">Start Shopping</Link>
        </Button>
      </section>
    </div>
  );
}
