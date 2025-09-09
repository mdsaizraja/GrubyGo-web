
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
    let attempts = 0;
    
    const unsubscribe = onSnapshot(
    orderRef,
    (docSnap) => {
        if (docSnap.exists()) {
            setOrder({ id: docSnap.id, ...docSnap.data() } as Order);
            setError(null);
        } else {
            // Order doesn't exist. It might be due to replication lag.
            // We don't set an error immediately. We let the loading state persist.
            setOrder(null);
        }
        setLoading(false);
    },
    (err) => {
        console.error("Error fetching order:", err);
        setError("Failed to listen to order updates.");
        setLoading(false);
    }
    );

    // After a delay, if we are still loading and have no order, we assume it's an error.
    const timeout = setTimeout(() => {
        if (loading && !order) {
            setError("Could not find the order. It may not have been created correctly.");
            setLoading(false);
        }
    }, 5000); // Wait for 5 seconds before timing out

    return () => {
        unsubscribe();
        clearTimeout(timeout);
    };
  }, [orderId]);

  return { order, loading, error };
};
