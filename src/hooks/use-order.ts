
'use client';

import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { type Order } from '@/lib/firestore';

export const useOrder = (orderId: string) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      setError("No order ID provided.");
      return;
    }

    const orderRef = doc(db, 'orders', orderId);
    
    // Add a small delay before starting the listener to account for write propagation
    const timer = setTimeout(() => {
        const unsubscribe = onSnapshot(
        orderRef,
        (docSnap) => {
            if (docSnap.exists()) {
            setOrder({ id: docSnap.id, ...docSnap.data() } as Order);
            setError(null); // Clear previous errors if found
            } else {
            // Keep loading for a bit in case it's just replication delay
             if (loading) {
                // Don't set an error immediately
             } else {
                setError("Order not found.");
                setOrder(null);
             }
            }
            setLoading(false);
        },
        (err) => {
            console.error("Error fetching order:", err);
            setError("Failed to listen to order updates.");
            setLoading(false);
        }
        );
        return () => unsubscribe();
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [orderId, loading]);

  return { order, loading, error };
};
