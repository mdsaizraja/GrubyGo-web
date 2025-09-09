

'use client';

import { createContext, useState, useEffect, ReactNode, useContext, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Product } from '@/lib/firestore';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: (showToast?: boolean) => void;
  cartCount: number;
  totalPrice: number;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

type LastAction = {
    type: 'add' | 'update' | 'remove' | null;
    productName?: string;
};

const getInitialCart = (): CartItem[] => {
    if (typeof window === 'undefined') {
        return [];
    }
    try {
        const storedCart = localStorage.getItem('cart');
        if (storedCart) {
            const parsedCart = JSON.parse(storedCart);
            // Basic validation to ensure it's an array of cart items
            if (Array.isArray(parsedCart) && parsedCart.every(item => item.product && typeof item.quantity === 'number')) {
                return parsedCart;
            }
        }
    } catch (error) {
        console.error("Failed to parse cart from localStorage", error);
    }
    return [];
};


export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(getInitialCart);
  const { toast } = useToast();
  const lastAction = useRef<LastAction>({ type: null });


  useEffect(() => {
    // Save cart to localStorage whenever it changes
    localStorage.setItem('cart', JSON.stringify(cartItems));

    // Show toast based on the last action, except for clear which is handled directly
    if (lastAction.current.type) {
        switch(lastAction.current.type) {
            case 'add':
                toast({ title: "Item added to cart", description: `${lastAction.current.productName} has been added.` });
                break;
            case 'update':
                 toast({ title: "Item updated in cart", description: `${lastAction.current.productName} quantity updated.` });
                break;
            case 'remove':
                toast({ title: "Item removed from cart" });
                break;
        }
        lastAction.current = { type: null }; // Reset after showing toast
    }

  }, [cartItems, toast]);

  const addToCart = (product: Product, quantity: number = 1) => {
    setCartItems(prevItems => {
        const existingItem = prevItems.find(item => item.product.id === product.id);
        if (existingItem) {
            lastAction.current = { type: 'update', productName: product.productName };
            return prevItems.map(item =>
                item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
            );
        } else {
            lastAction.current = { type: 'add', productName: product.productName };
            return [...prevItems, { product, quantity }];
        }
    });
  };

  const removeFromCart = (productId: string) => {
     setCartItems(prevItems => {
        const itemExists = prevItems.some(item => item.product.id === productId);
        if (itemExists) {
            lastAction.current = { type: 'remove' };
        }
        return prevItems.filter(item => item.product.id !== productId);
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
       setCartItems(prevItems => {
           lastAction.current = { type: 'update', productName: prevItems.find(i => i.product.id === productId)?.product.productName };
           return prevItems.map(item =>
               item.product.id === productId ? { ...item, quantity } : item
           )
       });
    }
  };

  const clearCart = (showToast = true) => {
    if (cartItems.length > 0 && showToast) {
        toast({ title: "Cart Cleared", description: "Your order has been placed successfully." });
    }
    setCartItems([]);
    // Reset any pending actions since the cart is now empty
    lastAction.current = { type: null };
  };

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const totalPrice = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
