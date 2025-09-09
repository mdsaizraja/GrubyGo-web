

'use client';

import { useParams, useRouter } from 'next/navigation';
import { useOrder } from '@/hooks/use-order';
import { Loader2, CheckCircle, Hourglass, Truck, Package, Bike, UserCheck, XCircle, Home } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { type OrderStatus } from '@/lib/firestore';
import { Progress } from '@/components/ui/progress';

const statusInfo: Record<OrderStatus, { icon: React.ReactNode, title: string, description: string, progress: number }> = {
    'Pending Confirmation': {
        icon: <Hourglass className="h-10 w-10 text-yellow-500 animate-spin" />,
        title: "Waiting for Seller Confirmation",
        description: "Your order has been placed. We're currently waiting for the seller to review and accept it. This should only take a moment.",
        progress: 20,
    },
    'Awaiting Delivery Partner': {
        icon: <UserCheck className="h-10 w-10 text-blue-500" />,
        title: "Finding a Delivery Partner",
        description: "Great news! The seller has accepted your order. We are now assigning a delivery partner to pick it up.",
        progress: 40,
    },
    'Processing': {
        icon: <Package className="h-10 w-10 text-blue-500" />,
        title: "Order Confirmed & Being Prepared",
        description: "Your order is confirmed! The seller is now preparing your items, and a delivery partner is on the way to the store.",
        progress: 60,
    },
    'Shipped': {
        icon: <Bike className="h-10 w-10 text-blue-500" />,
        title: "Out for Delivery",
        description: "Your order is on the move! Our delivery partner is on their way to you right now.",
        progress: 80,
    },
    'Delivered': {
        icon: <CheckCircle className="h-10 w-10 text-green-500" />,
        title: "Order Delivered!",
        description: "Your order has been successfully delivered. We hope you enjoy it!",
        progress: 100,
    },
    'Rejected': {
        icon: <XCircle className="h-10 w-10 text-red-500" />,
        title: "Order Rejected",
        description: "We're sorry, but the seller was unable to fulfill your order at this time. Any amount paid will be refunded.",
        progress: 0,
    },
     'Cancelled': {
        icon: <XCircle className="h-10 w-10 text-red-500" />,
        title: "Order Cancelled",
        description: "Your order has been cancelled as requested.",
        progress: 0,
    }
}

export default function OrderStatusPage() {
    const params = useParams();
    const router = useRouter();
    const orderId = params.orderId as string;
    const { order, loading, error } = useOrder(orderId);

    if (loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin" />
            </div>
        );
    }
    
    if (error || !order) {
        return (
            <div className="flex h-screen w-screen items-center justify-center p-4">
                 <Card className="w-full max-w-md text-center">
                     <CardHeader>
                        <CardTitle>Error</CardTitle>
                    </CardHeader>
                     <CardContent>
                        <p className="text-muted-foreground">{error || "Could not load order details."}</p>
                        <Button onClick={() => router.push('/dashboard')} className="mt-6">Go to Dashboard</Button>
                    </CardContent>
                 </Card>
            </div>
        )
    }

    const currentStatus = statusInfo[order.status];

    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
            <Card className="w-full max-w-md shadow-xl">
                <CardHeader className="text-center">
                    <div className="mx-auto w-fit rounded-full bg-muted p-4 mb-4">
                        {currentStatus.icon}
                    </div>
                    <CardTitle className="text-2xl">{currentStatus.title}</CardTitle>
                    <CardDescription>{currentStatus.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Progress value={currentStatus.progress} className="w-full"/>
                        <p className="text-xs text-muted-foreground text-center">Order ID: {order.orderId}</p>
                    </div>

                    <div className="text-center">
                         <Button onClick={() => router.push('/dashboard')}>
                            <Home className="mr-2 h-4 w-4" />
                            Back to Home
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
