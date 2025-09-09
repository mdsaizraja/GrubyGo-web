

'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { getOrdersByDeliveryPartner, updateOrderStatus, type Order, type OrderStatus } from '@/lib/firestore';
import { Loader2, ArrowLeft, Search, Truck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

function OrderStatusUpdater({ order, onStatusChange }: { order: Order; onStatusChange: (orderId: string, newStatus: OrderStatus) => void }) {
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();

    const handleUpdate = async (newStatus: OrderStatus) => {
        setIsUpdating(true);
        try {
            await updateOrderStatus(order.id, newStatus);
            onStatusChange(order.id, newStatus);
            toast({ title: "Success", description: `Order status updated to ${newStatus}.` });
        } catch (error) {
            console.error("Failed to update status", error);
            toast({ title: "Error", description: "Failed to update order status.", variant: "destructive" });
        } finally {
            setIsUpdating(false);
        }
    };
    
    const allowedTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
        'Processing': ['Shipped'],
        'Shipped': ['Delivered'],
    };

    const nextStatuses = allowedTransitions[order.status];

    if (!nextStatuses || ['Delivered', 'Cancelled', 'Rejected'].includes(order.status)) {
        let badgeVariant: "default" | "secondary" | "destructive" | "outline" = "outline";
        if (order.status === 'Delivered') badgeVariant = 'default';
        if (order.status === 'Cancelled' || order.status === 'Rejected') badgeVariant = 'destructive';
        if (order.status === 'Processing') return <Badge variant="secondary">Processing</Badge>;
        
        return <Badge variant={badgeVariant}>{order.status}</Badge>;
    }

    return (
        <Select onValueChange={(newStatus: OrderStatus) => handleUpdate(newStatus)} defaultValue={order.status} disabled={isUpdating}>
            <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Update status" />
            </SelectTrigger>
            <SelectContent>
                 <SelectItem value={order.status} disabled>{order.status}</SelectItem>
                 {nextStatuses.map(status => (
                     <SelectItem key={status} value={status}>{status}</SelectItem>
                 ))}
            </SelectContent>
        </Select>
    );
}

export default function DeliveryPartnerOrdersPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!authLoading && user) {
            setLoading(true);
            getOrdersByDeliveryPartner(user.uid)
                .then(setOrders)
                .catch(err => console.error("Failed to fetch orders:", err))
                .finally(() => setLoading(false));
        } else if (!authLoading && !user) {
            router.push('/delivery-partner/login');
        }
    }, [user, authLoading, router]);

    const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
        setOrders(prevOrders =>
            prevOrders.map(order =>
                order.id === orderId ? { ...order, status: newStatus } : order
            )
        );
    };
    
    const filteredOrders = orders.filter(order =>
        order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shippingAddress.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (authLoading || loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
            <div className="w-full max-w-7xl mx-auto space-y-6">
                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Link href="/delivery-partner/dashboard">
                        <Button variant="outline">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Dashboard
                        </Button>
                    </Link>
                 </div>

                 <Card>
                    <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div>
                            <CardTitle>My Deliveries</CardTitle>
                            <CardDescription>View and manage all orders you have accepted.</CardDescription>
                        </div>
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                placeholder="Search by Order ID or Address..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10"
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                       <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Order ID</TableHead>
                                        <TableHead>Deliver To</TableHead>
                                        <TableHead className="hidden md:table-cell">Date Accepted</TableHead>
                                        <TableHead className="text-center">Status / Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredOrders.length > 0 ? (
                                        filteredOrders.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell className="font-medium">{order.orderId}</TableCell>
                                                <TableCell>{order.shippingAddress}</TableCell>
                                                <TableCell className="hidden md:table-cell">{new Date(order.orderDate.seconds * 1000).toLocaleDateString()}</TableCell>
                                                <TableCell className="text-center">
                                                    <OrderStatusUpdater order={order} onStatusChange={handleStatusChange} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center">
                                                {loading ? 'Loading deliveries...' : 'No accepted deliveries found.'}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                       </div>
                    </CardContent>
                 </Card>
            </div>
        </div>
    );
}
