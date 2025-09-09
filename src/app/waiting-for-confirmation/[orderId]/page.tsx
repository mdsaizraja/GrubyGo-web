
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useOrder } from '@/hooks/use-order';
import { Loader2, Hourglass } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { type OrderStatus } from '@/lib/firestore';

const terminalStatuses: OrderStatus[] = ['Processing', 'Rejected', 'Cancelled', 'Shipped', 'Delivered'];

export default function WaitingForConfirmationPage() {
    const params = useParams();
    const router = useRouter();
    const orderId = params.orderId as string;
    const { order, loading, error } = useOrder(orderId);
    const [hasAttemptedRedirect, setHasAttemptedRedirect] = useState(false);

    useEffect(() => {
        // Prevent redirecting until we are sure there is an error
        if (error && !loading && !order) {
            console.error("Redirecting due to error:", error);
            router.push('/dashboard');
            return;
        }

        // Redirect only once, and only if the order is in a terminal state
        if (order && terminalStatuses.includes(order.status) && !hasAttemptedRedirect) {
            setHasAttemptedRedirect(true);
            router.replace(`/order-status/${orderId}`);
        }
    }, [order, error, loading, orderId, router, hasAttemptedRedirect]);
    
    // This is the main loading state for the page itself, before the hook returns anything.
    if (loading && !order) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin" />
                <p className="ml-4 text-lg">Locating your new order...</p>
            </div>
        );
    }

    // If there's an error and we're not loading, it's a real error.
    if (error && !loading) {
        return (
             <div className="flex h-screen w-screen items-center justify-center p-4">
                 <Card className="w-full max-w-md text-center">
                     <CardHeader>
                        <CardTitle>Error</CardTitle>
                    </CardHeader>
                     <CardContent>
                        <p className="text-muted-foreground">{error}</p>
                    </CardContent>
                 </Card>
            </div>
        )
    }
    
    // The primary waiting UI
    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
            <Card className="w-full max-w-md shadow-xl text-center">
                <CardHeader>
                    <div className="mx-auto w-fit rounded-full bg-muted p-4 mb-4">
                        <Hourglass className="h-10 w-10 text-yellow-500 animate-spin" />
                    </div>
                    <CardTitle className="text-2xl">Confirming Your Order</CardTitle>
                    <CardDescription>
                        We're waiting for the seller and a delivery partner to accept your request. Please wait, you will be redirected automatically. This may take a few minutes.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                     <p className="text-xs text-muted-foreground mt-4">Order ID: {order?.orderId || orderId}</p>
                </CardContent>
            </Card>
        </div>
    );
}
