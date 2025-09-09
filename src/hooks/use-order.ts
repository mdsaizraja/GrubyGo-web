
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
    
    const unsubscribe = onSnapshot(
        orderRef,
        (docSnap) => {
            if (docSnap.exists()) {
                setOrder({ id: docSnap.id, ...docSnap.data() } as Order);
                setError(null); // Clear any previous error if data is found
            } else {
                // Keep loading, as the document might not have replicated yet.
                // The component using this hook will decide when to time out.
                setOrder(null);
            }
            setLoading(false); // Set loading to false only after the first snapshot is received
        },
        (err) => {
            console.error("Error fetching order:", err);
            setError("Failed to listen to order updates.");
            setLoading(false);
        }
    );

    return () => {
        unsubscribe();
    };
  }, [orderId]);

  return { order, loading, error };
};
