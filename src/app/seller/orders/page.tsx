

'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { getOrdersBySeller, acceptOrderBySeller, updateOrderStatus, type Order, type OrderStatus } from '@/lib/firestore';
import { Loader2, ArrowLeft, Search, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Timestamp } from 'firebase/firestore';
import OrderAcceptanceTimer from '@/components/order-acceptance-timer';


function OrderStatusManager({ order, onStatusChange }: { order: Order; onStatusChange: (orderId: string, newStatus: OrderStatus, sellerAccepted?: boolean) => void }) {
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();

    const handleSellerAccept = async () => {
        setIsUpdating(true);
        try {
            await acceptOrderBySeller(order.id);
            onStatusChange(order.id, 'Awaiting Delivery Partner', true);
            toast({ title: "Success", description: `Order accepted. Waiting for delivery partner.` });
        } catch (error) {
             console.error("Failed to accept order", error);
            toast({ title: "Error", description: "Failed to accept order.", variant: "destructive" });
        } finally {
            setIsUpdating(false);
        }
    };
    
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
    
    if (order.status === 'Pending Confirmation') {
         return (
            <OrderAcceptanceTimer orderDate={order.orderDate}>
                <div className="flex gap-2 justify-center">
                    <Button size="sm" variant="default" onClick={handleSellerAccept} disabled={isUpdating}>
                        {isUpdating ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4" />}
                        <span className="ml-2 hidden sm:inline">Accept</span>
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleUpdate('Rejected')} disabled={isUpdating}>
                        {isUpdating ? <Loader2 className="h-4 w-4 animate-spin"/> : <X className="h-4 w-4" />}
                        <span className="ml-2 hidden sm:inline">Reject</span>
                    </Button>
                </div>
            </OrderAcceptanceTimer>
        )
    }

    // A map of available statuses to transition to, from the current status
    const allowedTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
        'Processing': ['Shipped', 'Cancelled'],
        'Shipped': ['Delivered'],
    };

    const nextStatuses = allowedTransitions[order.status];

    if (!nextStatuses || ['Delivered', 'Cancelled', 'Rejected', 'Awaiting Delivery Partner'].includes(order.status)) {
        let badgeVariant: "default" | "secondary" | "destructive" | "outline" = "outline";
        if (order.status === 'Delivered') badgeVariant = 'default';
        if (order.status === 'Cancelled' || order.status === 'Rejected') badgeVariant = 'destructive';
        if (order.status === 'Awaiting Delivery Partner') return <Badge className="bg-yellow-500">Awaiting Partner</Badge>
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


export default function AllOrdersPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!authLoading && user) {
            setLoading(true);
            const sixtySecondsAgo = Timestamp.now().seconds - 60;

            getOrdersBySeller(user.uid)
                .then(sellerOrders => {
                    const validOrders = sellerOrders.filter(order => {
                        if (order.status === 'Pending Confirmation') {
                            return order.orderDate.seconds > sixtySecondsAgo;
                        }
                        return true;
                    });
                    setOrders(validOrders);
                })
                .catch(err => console.error("Failed to fetch orders:", err))
                .finally(() => setLoading(false));
        } else if (!authLoading && !user) {
            router.push('/seller/login');
        }
    }, [user, authLoading, router]);

    const handleStatusChange = (orderId: string, newStatus: OrderStatus, sellerAccepted?: boolean) => {
        setOrders(prevOrders =>
            prevOrders.map(order => {
                 if (order.id !== orderId) return order;
                 const updatedOrder = { ...order, status: newStatus };
                 if (sellerAccepted) {
                     updatedOrder.sellerAccepted = true;
                 }
                 return updatedOrder;
            })
        );
    };

    const filteredOrders = useMemo(() => {
        if (!searchTerm) return orders;
        return orders.filter(order =>
            order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customerName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [orders, searchTerm]);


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
                    <div>
                        <Link href="/seller/dashboard">
                            <Button variant="outline">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Dashboard
                            </Button>
                        </Link>
                    </div>
                 </div>

                 <Card>
                    <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div>
                            <CardTitle>All Orders</CardTitle>
                            <CardDescription>View and manage all orders for your shop.</CardDescription>
                        </div>
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                placeholder="Search by Order ID or Customer..."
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
                                        <TableHead>Customer Name</TableHead>
                                        <TableHead className="hidden md:table-cell">Date</TableHead>
                                        <TableHead className="hidden sm:table-cell text-right">Amount</TableHead>
                                        <TableHead className="text-center">Status / Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredOrders.length > 0 ? (
                                        filteredOrders.map((order) => (
                                            <TableRow key={order.id}>
                                                <TableCell className="font-medium">{order.orderId}</TableCell>
                                                <TableCell>{order.customerName}</TableCell>
                                                <TableCell className="hidden md:table-cell">{new Date(order.orderDate.seconds * 1000).toLocaleDateString()}</TableCell>
                                                <TableCell className="hidden sm:table-cell text-right">₹{order.totalAmount.toFixed(2)}</TableCell>
                                                <TableCell className="text-center">
                                                    <OrderStatusManager order={order} onStatusChange={handleStatusChange} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-24 text-center">
                                                {loading ? 'Loading orders...' : 'No orders found.'}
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
