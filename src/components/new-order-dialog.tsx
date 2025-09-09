

'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from './ui/button';
import { Order } from '@/lib/firestore';
import CountdownTimer from './countdown-timer';
import { Loader2, Check, X } from 'lucide-react';

interface NewOrderDialogProps {
    order: Order | null;
    isOpen: boolean;
    onClose: () => void;
    onAccept: (orderId: string) => Promise<void>;
    onReject: (orderId: string) => Promise<void>;
    onTimeout: (orderId: string) => void;
    type: 'seller' | 'delivery-partner';
}

export default function NewOrderDialog({ order, isOpen, onClose, onAccept, onReject, onTimeout, type }: NewOrderDialogProps) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            audioRef.current = new Audio('/notification.mp3');
        }
    }, []);

    useEffect(() => {
        if (isOpen && audioRef.current) {
            audioRef.current.play().catch(e => console.log("Audio play failed:", e));
        } else if (!isOpen) {
             setIsProcessing(false);
        }
    }, [isOpen]);

    const handleAccept = async () => {
        if (!order) return;
        setIsProcessing(true);
        await onAccept(order.id);
        setIsProcessing(false);
    }
    
    const handleReject = async () => {
        if (!order) return;
        setIsProcessing(true);
        await onReject(order.id);
        setIsProcessing(false);
    }

    if (!order) {
        return null;
    }

    const onDialogTimeout = () => {
        if(order) {
            onTimeout(order.id);
        }
    }

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-center text-2xl">
                        {type === 'seller' ? "New Order Received!" : "New Delivery Request!"}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-center pt-2">
                       You have 60 seconds to accept or reject this request.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                
                <div className="flex flex-col items-center justify-center gap-4 py-4">
                    <CountdownTimer 
                        key={order.id} 
                        duration={60} 
                        onComplete={onDialogTimeout} 
                        className="h-28 w-28" 
                    />
                     <div>
                        <p className="text-center font-semibold">Order ID: {order.orderId}</p>
                        {type === 'delivery-partner' && (
                            <div className="text-center text-sm text-muted-foreground mt-2">
                                <p>Pickup: {order.pickupAddress}</p>
                                <p>Dropoff: {order.shippingAddress}</p>
                            </div>
                        )}
                    </div>
                </div>

                <AlertDialogFooter className="grid grid-cols-2 gap-4">
                    <Button variant="destructive" onClick={handleReject} disabled={isProcessing}>
                        {isProcessing ? <Loader2 className="h-4 w-4 animate-spin"/> : <X className="h-4 w-4" />}
                        <span className="ml-2">Reject</span>
                    </Button>
                    <Button onClick={handleAccept} disabled={isProcessing}>
                        {isProcessing ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4" />}
                        <span className="ml-2">Accept</span>
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

    