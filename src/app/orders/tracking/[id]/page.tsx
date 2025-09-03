
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { CheckCircle, Circle, CookingPot, Home, MapPin, Phone, Star, Store } from 'lucide-react';

const deliveryStatus = [
  { name: 'Order Confirmed', completed: true },
  { name: 'Preparing Food', completed: true },
  { name: 'Out for Delivery', completed: true },
  { name: 'Arriving Soon', completed: false },
];

export default function OrderTrackingPage({ params }: { params: { id: string } }) {

  const driverPosition = { top: '55%', left: '60%' }; // Mock driver position

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2">
          <Card className="h-[400px] md:h-[600px] w-full overflow-hidden">
            <div className="relative w-full h-full bg-muted">
              {/* This div represents the map */}
              <div className="absolute inset-0 bg-green-100" />
              <MapPin className="absolute text-red-500 h-10 w-10" style={{top: '80%', left: '80%'}}/>
              <Home className="absolute text-blue-500 h-8 w-8" style={{top: '82%', left: '82%'}}/>

              <MapPin className="absolute text-orange-500 h-10 w-10" style={{top: '20%', left: '30%'}}/>
              <Store className="absolute text-orange-700 h-8 w-8" style={{top: '22%', left: '32%'}}/>
              
              <div 
                className="absolute transition-all duration-1000 ease-linear"
                style={driverPosition}
              >
                <div className="relative">
                  <div className="absolute -inset-2 rounded-full bg-primary/30 animate-ping"></div>
                  <Avatar className="h-12 w-12 border-4 border-primary bg-primary-foreground shadow-lg">
                    <AvatarImage src="https://picsum.photos/100/100?random=51" alt="Driver" />
                    <AvatarFallback>D</AvatarFallback>
                  </Avatar>
                </div>
              </div>

               <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <line 
                    x1="32.5%" y1="23%" 
                    x2="61%" y2="57%"
                    stroke="#F97316" 
                    strokeWidth="3" 
                    strokeDasharray="8 8"
                  />
                  <line 
                    x1="61%" y1="57%"
                    x2="82.5%" y2="83%"
                    stroke="#9CA3AF" 
                    strokeWidth="3" 
                    strokeDasharray="8 8"
                  />
              </svg>

            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <div className='flex justify-between items-start'>
                <div>
                  <CardTitle>Order {params.id}</CardTitle>
                  <CardDescription>Estimated Arrival: 15-20 mins</CardDescription>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">$32.50</p>
                  <p className="text-xs text-muted-foreground">3 items</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
               <div>
                <h3 className="font-semibold mb-4 text-lg">Delivery Status</h3>
                <div className="space-y-6">
                  {deliveryStatus.map((status, index) => (
                    <div key={status.name} className="flex items-start">
                      <div className="flex flex-col items-center mr-4">
                        {status.completed ? (
                          <CheckCircle className="h-6 w-6 text-primary" />
                        ) : (
                          <Circle className="h-6 w-6 text-muted" />
                        )}
                        {index < deliveryStatus.length - 1 && (
                           <div className={cn("w-0.5 h-8 mt-2", status.completed ? 'bg-primary' : 'bg-muted')}></div>
                        )}
                      </div>
                      <div className={cn("pt-0.5", status.completed ? 'font-semibold' : 'text-muted-foreground')}>
                        {status.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Separator/>
              <div>
                 <h3 className="font-semibold mb-3 text-lg">Your Delivery Partner</h3>
                 <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src="https://picsum.photos/100/100?random=51" alt="Driver" />
                      <AvatarFallback>D</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-bold">Mike P.</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        <span>4.9 (500+ ratings)</span>
                      </div>
                    </div>
                    <Button size="icon" variant="outline" className="ml-auto">
                      <Phone className="h-5 w-5"/>
                    </Button>
                 </div>
              </div>
            </CardContent>
             <CardFooter>
              <Button variant="outline" className='w-full'>Report an Issue</Button>
            </CardFooter>
          </Card>
        </div>

      </div>
    </div>
  );
}
