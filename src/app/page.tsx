
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CategoryCard } from '@/components/category-card';
import { ShoppingBasket, UtensilsCrossed, Pill, Cog, Printer } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Image from 'next/image';
import { products } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const categories = [
  {
    title: 'Groceries',
    description: 'Fresh produce, pantry staples, and more.',
    icon: <ShoppingBasket className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-green-100 to-green-200',
    textColor: 'text-green-900',
  },
  {
    title: 'Food',
    description: 'Order from your favorite local restaurants.',
    icon: <UtensilsCrossed className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-orange-100 to-orange-200',
    textColor: 'text-orange-900',
  },
  {
    title: 'Pharmacy',
    description: 'Over-the-counter essentials delivered.',
    icon: <Pill className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-blue-100 to-blue-200',
    textColor: 'text-blue-900',
  },
  {
    title: 'Services',
    description: 'Book appointments for various home services.',
    icon: <Cog className="h-12 w-12" />,
    href: '/dashboard',
    color: 'from-purple-100 to-purple-200',
    textColor: 'text-purple-900',
  },
  {
    title: 'Print',
    description: 'Get documents and photos printed on demand.',
    icon: <Printer className="h-12 w-12" />,
    href: '/print',
    color: 'from-yellow-100 to-yellow-200',
    textColor: 'text-yellow-900',
  },
];

const heroSlides = [
  {
    title: 'Groceries in a flash.',
    description: 'Fresh ingredients and household essentials delivered in minutes.',
    image: 'https://picsum.photos/1200/600?random=13',
    'data-ai-hint': 'grocery store',
  },
  {
    title: 'Your cravings, delivered.',
    description: 'Explore local restaurants and get your favorite food delivered warm.',
    image: 'https://picsum.photos/1200/600?random=14',
    'data-ai-hint': 'restaurant food',
  },
  {
    title: 'Pharmacy at your doorstep.',
    description: 'Over-the-counter medicines and wellness products when you need them.',
    image: 'https://picsum.photos/1200/600?random=15',
    'data-ai-hint': 'pharmacy shelf',
  },
];

export default function Home() {
  const bestsellingProducts = products.slice(0, 4);
  const topRatedProducts = products.slice(4, 8);

  return (
    <>
      <section className="relative w-full h-[50vh] md:h-[70vh] flex items-center justify-center text-center text-white overflow-hidden">
        <Carousel
          className="w-full h-full"
          opts={{ loop: true }}
          
        >
          <CarouselContent className="h-full">
            {heroSlides.map((slide, index) => (
              <CarouselItem key={index} className="h-full">
                <div className="relative w-full h-full">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    className="object-cover"
                    data-ai-hint={slide['data-ai-hint']}
                  />
                  <div className="absolute inset-0 bg-black/50" />
                  <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
                     <div className="animate-text-reveal [animation-fill-mode:backwards]">
                      <h1 className="text-3xl md:text-5xl font-bold font-headline tracking-tight mb-4 text-shadow-lg">
                        {slide.title}
                      </h1>
                      <p className="text-base md:text-lg text-white/90 max-w-3xl mx-auto mb-8 animate-text-reveal [animation-fill-mode:backwards] [animation-delay:0.5s]">
                        {slide.description}
                      </p>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex" />
          <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex" />
        </Carousel>
      </section>

      <section className="bg-muted/50 w-full py-16">
        <div className="container mx-auto px-4">
           <h2 className="text-3xl font-bold text-center mb-10 font-headline">What are you looking for?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
            {categories.map((category, index) => (
               <div
                key={category.title}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <CategoryCard {...category} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="w-full py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10 font-headline">Recommended For You</h2>
            <Tabs defaultValue="bestselling" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
                <TabsTrigger value="bestselling">Bestselling</TabsTrigger>
                <TabsTrigger value="toprated">Top-rated</TabsTrigger>
              </TabsList>
              <TabsContent value="bestselling">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  {bestsellingProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="toprated">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  {topRatedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
        </div>
      </section>
    </>
  );
}
