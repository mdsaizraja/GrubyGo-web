import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UtensilsCrossed, Bike, ShoppingCart } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  return (
    <>
      <section className="relative w-full h-[60vh] md:h-[80vh] flex items-center justify-center text-center text-white">
        <Image
          src="https://picsum.photos/1920/1080"
          alt="Hero background"
          data-ai-hint="food delivery"
          fill
          className="object-cover -z-10 brightness-50"
        />
        <div className="container mx-auto px-4 animate-fade-in-up">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Your Cravings, Delivered.
          </h1>
          <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            From your favorite local restaurants to your doorstep, GrubyGo brings the food you love right to you.
          </p>
          <Button size="lg">Get Started</Button>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                  <ShoppingCart className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="mt-4">1. Place an Order</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Browse through countless restaurants and choose your favorite meal.
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                  <UtensilsCrossed className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="mt-4">2. We Prepare It</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Your chosen restaurant prepares your order with care and precision.
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                  <Bike className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="mt-4">3. We Deliver</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Our delivery partners bring your food to you, fast and fresh.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
