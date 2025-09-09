
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useOrder } from '@/hooks/use-order';
import { Loader2, Hourglass } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { type OrderStatus } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';

// These are the statuses that mean the waiting period is over.
const terminalStatuses: OrderStatus[] = ['Processing', 'Rejected', 'Cancelled', 'Shipped', 'Delivered'];

export default function WaitingForConfirmationPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const orderId = params.orderId as string;
    const { order, loading, error } = useOrder(orderId);

    useEffect(() => {
        // If a hard error occurs fetching the document, inform user and redirect.
        if (error) {
            toast({
                title: 'Error Loading Order',
                description: 'Could not find the order you placed. Please check "My Orders".',
                variant: 'destructive',
            });
            router.push('/dashboard');
            return;
        }

        // If the order is successfully loaded and its status is terminal, redirect to the main status page.
        if (order && terminalStatuses.includes(order.status)) {
            router.replace(`/order-status/${orderId}`);
        }
        
        // While loading, or if the order is found but not in a terminal state, this component will continue to render the waiting UI.
        // No 'else' block is needed because we want to stay on this page by default.

    }, [order, error, orderId, router, toast]);
    
    // The primary waiting UI. This is shown while loading, or while the order is in a non-terminal state.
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
