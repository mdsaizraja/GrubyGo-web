
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Truck, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const benefits = [
    { text: 'Reach thousands of new customers in your area.', icon: <Store className="h-5 w-5 text-primary" /> },
    { text: 'Increase your sales with our marketing tools.', icon: <CheckCircle className="h-5 w-5 text-primary" /> },
    { text: 'Seamless order management and delivery logistics.', icon: <Truck className="h-5 w-5 text-primary" /> },
];

export default function SellerOnboardingPage() {
    return (
        <div className="bg-muted/40">
            <div className="container mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="order-2 md:order-1">
                        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4">Grow Your Business with GrubyGo</h1>
                        <p className="text-lg text-muted-foreground mb-8">Join our platform to connect with a larger audience and boost your revenue. We handle the delivery, so you can focus on what you do best.</p>
                        <ul className="space-y-4 mb-8">
                            {benefits.map((benefit, index) => (
                                <li key={index} className="flex items-center gap-3">
                                    {benefit.icon}
                                    <span className="font-medium">{benefit.text}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Button asChild size="lg">
                                <Link href="/auth/sign-up?role=seller">Get Started</Link>
                            </Button>
                            <Button asChild variant="outline" size="lg">
                                <Link href="/auth/sign-in">Sign In to Seller Dashboard</Link>
                            </Button>
                        </div>
                    </div>
                    <div className="order-1 md:order-2">
                        <Image
                            src="https://picsum.photos/600/500?random=20"
                            alt="Happy seller using GrubyGo"
                            width={600}
                            height={500}
                            className="rounded-xl shadow-2xl"
                            data-ai-hint="store owner restaurant"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
