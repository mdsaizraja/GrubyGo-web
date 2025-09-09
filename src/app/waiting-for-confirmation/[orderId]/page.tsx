
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useOrder } from '@/hooks/use-order';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { type OrderStatus } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import CountdownTimer from '@/components/countdown-timer';
import { Button } from '@/components/ui/button';

// The final statuses that should trigger a redirect away from this page
const terminalStatuses: OrderStatus[] = ['Processing', 'Rejected', 'Cancelled'];

export default function WaitingForConfirmationPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const orderId = params.orderId as string;
    const { order, loading, error } = useOrder(orderId);
    const [timedOut, setTimedOut] = useState(false);

    useEffect(() => {
        if (error) {
            // This error is from the useOrder hook, e.g., permissions issue
            toast({
                title: 'Error Loading Order',
                description: 'There was a problem finding your order. Please check "My Orders" for status.',
                variant: 'destructive',
            });
            router.push('/dashboard');
            return;
        }

        // If the order status changes to a terminal state, redirect.
        if (order && terminalStatuses.includes(order.status)) {
             let toastMessage = 'Your order is being processed.';
            if (order.status === 'Rejected' || order.status === 'Cancelled') {
                toastMessage = `Your order was ${order.status.toLowerCase()}.`;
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
    
    const handleTimeout = () => {
        // This is called by the countdown timer when it reaches zero.
        // We only consider it a timeout if the order status hasn't moved to a terminal state yet.
        if (!order || !terminalStatuses.includes(order.status)) {
            setTimedOut(true);
        }
    }
    
    // Initial loading state while the useOrder hook makes its first attempt
    if (loading) {
        return (
             <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
                <Loader2 className="h-12 w-12 animate-spin" />
             </div>
        )
    }

    // This handles the case where the order is not found after the initial load.
    // It's a "soft" error because the order might still be replicating. The timer handles the hard timeout.
     if (!order && !loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
                <Card className="w-full max-w-md shadow-xl text-center">
                    <CardHeader>
                        <CardTitle>Looking for your order...</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <Loader2 className="h-12 w-12 animate-spin mx-auto" />
                         <p className="text-muted-foreground mt-4">This should only take a moment.</p>
                    </CardContent>
                </Card>
            </div>
        )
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
                        ? "We're sorry, we couldn't find a seller or delivery partner in time. Your order has been cancelled and you have not been charged. Please try again."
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
