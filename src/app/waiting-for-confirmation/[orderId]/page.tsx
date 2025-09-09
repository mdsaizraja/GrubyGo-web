
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useOrder } from '@/hooks/use-order';
import { Loader2, Hourglass, XCircle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { type OrderStatus } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import CountdownTimer from '@/components/countdown-timer';
import { Button } from '@/components/ui/button';

const terminalStatuses: OrderStatus[] = ['Processing', 'Rejected', 'Cancelled', 'Awaiting Delivery Partner'];

export default function WaitingForConfirmationPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const orderId = params.orderId as string;
    const { order, loading, error } = useOrder(orderId);
    const [timedOut, setTimedOut] = useState(false);

    useEffect(() => {
        if (error) {
            toast({
                title: 'Error Loading Order',
                description: 'There was a problem finding your order. Please check "My Orders" for status.',
                variant: 'destructive',
            });
            router.push('/dashboard');
            return;
        }

        if (order && terminalStatuses.includes(order.status)) {
             let toastMessage = 'Your order is being processed.';
            if (order.status === 'Rejected' || order.status === 'Cancelled') {
                toastMessage = `Your order was ${order.status.toLowerCase()}.`;
            } else if (order.status === 'Awaiting Delivery Partner') {
                toastMessage = 'Seller has accepted! Waiting for a delivery partner.';
            } else if (order.status === 'Processing') {
                toastMessage = 'Order confirmed! A delivery partner is on the way.';
            }

            toast({
                title: 'Order Status Updated',
                description: toastMessage,
                variant: 'default',
            });
            router.replace(`/order-status/${orderId}`);
        }

    }, [order, error, orderId, router, toast]);
    
    if (loading && !order) {
        return (
             <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
                <Loader2 className="h-12 w-12 animate-spin" />
             </div>
        )
    }

    const handleTimeout = () => {
        if (!order || !terminalStatuses.includes(order.status)) {
            setTimedOut(true);
        }
    }
    
    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
            <Card className="w-full max-w-md shadow-xl text-center">
                <CardHeader>
                    <div className="mx-auto w-fit rounded-full mb-4">
                       {timedOut ? (
                           <XCircle className="h-16 w-16 text-destructive"/>
                       ) : (
                           <CountdownTimer onComplete={handleTimeout} />
                       )}
                    </div>
                     <CardTitle className="text-2xl">
                        {timedOut ? "Confirmation Failed" : "Confirming Your Order"}
                    </CardTitle>
                    <CardDescription>
                        {timedOut 
                        ? "We couldn't confirm your order with a seller and delivery partner in time. Please try placing your order again."
                        : "We're waiting for the seller and a delivery partner to accept your request. This may take up to 60 seconds."
                        }
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {timedOut ? (
                        <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
                    ) : (
                        <p className="text-xs text-muted-foreground mt-4">Order ID: {order?.orderId || 'Loading...'}</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
