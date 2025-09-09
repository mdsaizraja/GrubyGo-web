
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useOrder } from '@/hooks/use-order';
import { Loader2, Hourglass } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { type OrderStatus } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';

const terminalStatuses: OrderStatus[] = ['Processing', 'Rejected', 'Cancelled'];

export default function WaitingForConfirmationPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const orderId = params.orderId as string;
    const { order, loading, error } = useOrder(orderId);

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
                     <p className="text-xs text-muted-foreground mt-4">Order ID: {order?.orderId || 'Loading...'}</p>
                </CardContent>
            </Card>
        </div>
    );
}
