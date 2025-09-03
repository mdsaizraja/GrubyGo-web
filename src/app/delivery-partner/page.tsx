
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Zap, Clock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const benefits = [
    { text: 'Earn competitive pay and tips for every delivery.', icon: <DollarSign className="h-5 w-5 text-primary" /> },
    { text: 'Work on your own schedule. Be your own boss.', icon: <Clock className="h-5 w-5 text-primary" /> },
    { text: 'Get started quickly and easily. Sign up in minutes.', icon: <Zap className="h-5 w-5 text-primary" /> },
];

export default function DeliveryPartnerPage() {
    return (
        <div className="bg-muted/40">
            <div className="container mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                         <Image
                            src="https://picsum.photos/600/500?random=21"
                            alt="Happy delivery partner on a scooter"
                            width={600}
                            height={500}
                            className="rounded-xl shadow-2xl"
                            data-ai-hint="delivery driver scooter"
                        />
                    </div>
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4">Ride and Earn with GrubyGo</h1>
                        <p className="text-lg text-muted-foreground mb-8">Become a delivery partner and start earning on your own terms. Deliver groceries, food, and essentials to people in your city.</p>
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
                                <Link href="/auth/sign-up?role=delivery">Start Earning</Link>
                            </Button>
                            <Button asChild variant="outline" size="lg">
                                <Link href="/auth/sign-in">Partner Login</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

