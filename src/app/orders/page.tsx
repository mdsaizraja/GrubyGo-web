

'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { getOrdersByCustomer, type Order, type OrderStatus } from '@/lib/firestore';
import { Loader2, ArrowLeft, Package, Calendar, Tag, FileText, CheckCircle, Truck, XCircle, Hourglass, HelpCircle, UserCheck } from 'lucide-react';
import Header from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import Link from 'next/link';

function getStatusInfo(status: OrderStatus) {
    switch (status) {
        case 'Pending Confirmation':
            return { icon: <HelpCircle className="h-4 w-4 text-gray-500" />, text: 'Pending', color: 'bg-gray-100 text-gray-800' };
        case 'Awaiting Delivery Partner':
            return { icon: <UserCheck className="h-4 w-4 text-blue-500" />, text: 'Seller Accepted', color: 'bg-blue-100 text-blue-800' };
        case 'Processing':
            return { icon: <Hourglass className="h-4 w-4 text-yellow-500" />, text: 'Processing', color: 'bg-yellow-100 text-yellow-800' };
        case 'Shipped':
             return { icon: <Truck className="h-4 w-4 text-blue-500" />, text: 'Shipped', color: 'bg-blue-100 text-blue-800' };
        case 'Delivered':
            return { icon: <CheckCircle className="h-4 w-4 text-green-500" />, text: 'Delivered', color: 'bg-green-100 text-green-800' };
        case 'Cancelled':
            return { icon: <XCircle className="h-4 w-4 text-red-500" />, text: 'Cancelled', color: 'bg-red-100 text-red-800' };
        case 'Rejected':
            return { icon: <XCircle className="h-4 w-4 text-red-500" />, text: 'Rejected', color: 'bg-red-100 text-red-800' };
        default:
            return { icon: <FileText className="h-4 w-4" />, text: status, color: 'bg-gray-100 text-gray-800' };
    }
}

export default function OrdersPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.push('/login');
            } else {
                setLoading(true);
                getOrdersByCustomer(user.uid)
                    .then(setOrders)
                    .catch(err => {
                        console.error("Failed to fetch orders:", err);
                        // Optionally show a toast message here
                    })
                    .finally(() => setLoading(false));
            }
        }
    }, [user, authLoading, router]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(price);
    };

    if (authLoading || loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-900">
            <Header />
            <main className="flex-grow container mx-auto px-4 sm:px-6 py-8">
                <div className="mb-6">
                    <Link href="/dashboard">
                        <Button variant="outline">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Dashboard
                        </Button>
                    </Link>
                </div>
                
                <h1 className="text-3xl font-bold tracking-tight mb-6">My Orders</h1>

                {orders.length === 0 ? (
                    <div className="text-center py-16">
                        <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h2 className="mt-4 text-xl font-medium">You have no orders yet.</h2>
                        <p className="text-muted-foreground mt-2">Start shopping to see your orders here.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map(order => {
                            const statusInfo = getStatusInfo(order.status);
                            return (
                            <Card key={order.id} className="shadow-md">
                                <CardHeader className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                    <div>
                                        <CardTitle className="flex items-center gap-3">
                                            Order #{order.orderId}
                                            <Badge variant="outline" className={statusInfo.color}>
                                                {statusInfo.icon}
                                                <span className="ml-1.5">{statusInfo.text}</span>
                                            </Badge>
                                        </CardTitle>
                                        <CardDescription className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                                            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{new Date(order.orderDate.seconds * 1000).toLocaleDateString()}</span>
                                            <span className="flex items-center gap-1.5"><Tag className="h-4 w-4" />{formatPrice(order.totalAmount)}</span>
                                        </CardDescription>
                                    </div>
                                     <Link href={`/order-status/${order.id}`} passHref>
                                        <Button variant="outline" size="sm">Track Order</Button>
                                    </Link>
                                </CardHeader>
                                <CardContent>
                                    <Separator className="mb-4"/>
                                    <h4 className="font-semibold mb-3">Items</h4>
                                    <div className="space-y-3">
                                        {order.items.map(item => (
                                            <div key={item.productId} className="flex items-center gap-4">
                                                <Image
                                                    src={item.productImage}
                                                    alt={item.productName}
                                                    width={64}
                                                    height={64}
                                                    className="rounded-md object-cover aspect-square border"
                                                />
                                                <div className="flex-grow">
                                                    <p className="font-medium">{item.productName}</p>
                                                    <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                                                </div>
                                                <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <Separator className="my-4"/>
                                    <div className="text-sm">
                                        <p className="font-semibold">Shipping Address:</p>
                                        <p className="text-muted-foreground">{order.shippingAddress}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        )})}
                    </div>
                )}
            </main>
        </div>
    );
}
