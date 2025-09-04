
import { CategoryCard } from '@/components/category-card';
import { Button } from '@/components/ui/button';
import { categories } from '@/lib/data';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Image from 'next/image';

const heroImages = [
  { src: 'https://picsum.photos/1200/600?random=1', alt: 'Assorted groceries', 'data-ai-hint': 'groceries food' },
  { src: 'https://picsum.photos/1200/600?random=2', alt: 'Fresh produce', 'data-ai-hint': 'fresh produce' },
  { src: 'https://picsum.photos/1200/600?random=3', alt: 'Delivery driver at door', 'data-ai-hint': 'delivery courier' },
];

export default function Home() {
  return (
    <>
      <section className="relative w-full h-[50vh] md:h-[70vh] text-white">
        <Carousel className="w-full h-full">
          <CarouselContent>
            {heroImages.map((image, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[50vh] md:h-[70vh]">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-cover"
                    data-ai-hint={image['data-ai-hint']}
                    priority={index === 0}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          <div className="bg-black/40 p-6 rounded-lg backdrop-blur-sm">
            <h1 className="text-4xl md:text-6xl font-bold font-headline drop-shadow-lg mb-4 animate-text-reveal [animation-fill-mode:backwards]">
              Your daily essentials,
              <br />
              <span className="text-primary">delivered in minutes.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl text-neutral-200 mb-8 animate-fade-in-up [animation-delay:0.5s] [animation-fill-mode:backwards]">
              From groceries and food to pharmacy and printing, get what you need, when you need it.
            </p>
            <div className="animate-fade-in-up [animation-delay:1s] [animation-fill-mode:backwards]">
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Explore Nearby Stores
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 font-headline">
            What can we get for you?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {categories.map((cat, index) => (
              <div
                key={cat.title}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'backwards' }}
              >
                <CategoryCard
                  title={cat.title}
                  description={cat.description}
                  icon={cat.icon}
                  href={cat.href}
                  color={cat.color}
                  textColor={cat.textColor}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
