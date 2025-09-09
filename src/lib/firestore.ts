

import { db, storage } from './firebase';
import { doc, setDoc, getDoc, collection, getDocs, updateDoc, serverTimestamp, Timestamp, addDoc, query, where, deleteDoc, writeBatch } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { type CartItem } from '@/contexts/cart-context';

export interface SellerData {
  uid: string;
  shopName: string;
  ownerName: string;
  category: 'grocery' | 'food' | 'pharmacy' | 'electronics' | string;
  phoneNumber: string;
  email: string;
  address: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  submittedAt: Timestamp;
  latitude?: number;
  longitude?: number;
  rating?: number;

  // Category specific fields
  cuisineType?: string;
  openingTime?: string;
  closingTime?: string;
  closedDays?: string;
  groceryTypes?: string;
  licenseNumber?: string;
  services?: string;
  electronicsTypes?: string;

  // Step 2: Compliance Info
  panNumber: string;
  gstin: string;
  photoId: string; // Will store URL
  shopLicense: string; // Will store URL
  selfie: string; // Will store URL
  cancelledCheque: string; // Will store URL

  // Step 3: Bank Details
  accountHolderName: string;
  bankAccountNumber: string;
  bankIfscCode: string;
  bankName: string;
  upiId: string;

  // Step 4: Consent
  termsAccepted: boolean;
}

export interface DeliveryPartnerData {
    uid: string;
    name: string;
    age: number;
    phoneNumber: string;
    email: string;
    address: string;
    pincode: string;
    aadhaarCardUrl: string;
    drivingLicenseUrl: string;
    approvalStatus: 'pending' | 'approved' | 'rejected';
    submittedAt: Timestamp;
    termsAccepted: boolean;
    availability: 'online' | 'offline';
}

export interface Product {
  id: string;
  sellerUid: string;
  productName: string;
  price: number;
  productImage: string;
  category: 'grocery' | 'electronics' | 'food' | 'pharmacy';
  stockQuantity?: number;
  shortDescription?: string;
  createdAt?: Timestamp;
  // Grocery fields
  subcategory?: string;
  unitOfMeasure?: string;
  // Electronics fields
  brand?: string;
  warrantyPeriod?: string;
  // Food fields
  restaurantName?: string;
  cuisine?: string;
  makingTime?: number;
  availabilityType?: 'always' | 'range';
  availabilityStartTime?: string;
  availabilityEndTime?: string;
  // Pharmacy fields
  prescriptionRequired?: boolean;
  manufacturer?: string;
}

// Type guards for convenience, though not strictly necessary with optional fields
export type GroceryProduct = Product & { category: 'grocery', subcategory: string, unitOfMeasure: string };
export type ElectronicsProduct = Product & { category: 'electronics', brand: string, warrantyPeriod: string };
export type FoodProduct = Product & { category: 'food', restaurantName: string, cuisine: string, availabilityType: 'always' | 'range' };
export type PharmacyProduct = Product & { category: 'pharmacy', prescriptionRequired: boolean, manufacturer: string };


// Order Interface
export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 
  | 'Pending Confirmation'
  | 'Awaiting Delivery Partner'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Rejected';


export interface Order {
    id: string;
    orderId: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    items: OrderItem[];
    totalAmount: number;
    status: OrderStatus;
    orderDate: Timestamp;
    shippingAddress: string; // Drop location
    pickupAddress: string; // Pickup location
    pincode: string; // Pincode of the shipping address
    sellerUid: string; 
    deliveryPartnerId?: string | null;
    sellerAccepted?: boolean;
}

export interface ServiceableLocation {
    id: string;
    pincode: string;
    createdAt: Timestamp;
}

export interface CheckoutDetails {
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: 'cod' | 'online';
}


// Upload a file to Firebase Storage and get the URL
export const uploadFile = async (file: File, path: string): Promise<string> => {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
};

// Save a new product to Firestore
export const saveProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const productsCollection = collection(db, 'products');
    await addDoc(productsCollection, {
        ...productData,
        createdAt: serverTimestamp(),
    });
};

// Update an existing product
export const updateProduct = async (productId: string, productData: Partial<Product>) => {
    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, {
        ...productData,
        updatedAt: serverTimestamp(),
    });
};

// Delete a product from Firestore and its image from Storage
export const deleteProduct = async (productId: string) => {
    const productRef = doc(db, 'products', productId);
    const productSnap = await getDoc(productRef);
    if (!productSnap.exists()) {
        throw new Error("Product not found");
    }
    const productData = productSnap.data() as Product;
    
    // Delete the image from Firebase Storage
    if (productData.productImage) {
        try {
            const imageRef = ref(storage, productData.productImage);
            await deleteObject(imageRef);
        } catch (error: any) {
            // It's okay if the image doesn't exist, log it and continue
            if (error.code !== 'storage/object-not-found') {
                console.error("Error deleting product image:", error);
            }
        }
    }
    
    // Delete the product document from Firestore
    await deleteDoc(productRef);
};


// Get products by category for the customer view
export const getProductsByCategory = async (category: string, subcategory?: string): Promise<Product[]> => {
    const productsCollection = collection(db, 'products');
    let q;
    if (subcategory) {
        q = query(productsCollection, where("category", "==", category), where("subcategory", "==", subcategory));
    } else {
        q = query(productsCollection, where("category", "==", category));
    }
    const productSnapshot = await getDocs(q);
    const productList = productSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Product));
    return productList;
};

// Get a single product by its ID
export const getProductById = async (productId: string): Promise<Product | null> => {
    const productRef = doc(db, 'products', productId);
    const docSnap = await getDoc(productRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Product;
    }
    return null;
};

// Get products for a specific seller
export const getProductsBySeller = async (sellerUid: string): Promise<Product[]> => {
    const productsCollection = collection(db, 'products');
    const q = query(productsCollection, where("sellerUid", "==", sellerUid));
    const productSnapshot = await getDocs(q);
    const productList = productSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Product));
    return productList;
};


// Save seller data to Firestore
export const saveSellerData = async (uid: string, data: Omit<SellerData, 'uid' | 'approvalStatus' | 'submittedAt'>) => {
  const sellerRef = doc(db, 'sellers', uid);
  await setDoc(sellerRef, {
    ...data,
    approvalStatus: 'pending',
    submittedAt: serverTimestamp(),
  }, { merge: true });
};

// Get a single seller's data
export const getSellerData = async (uid: string): Promise<SellerData | null> => {
  const sellerRef = doc(db, 'sellers', uid);
  const docSnap = await getDoc(sellerRef);
  if (docSnap.exists()) {
    return { uid, ...docSnap.data() } as SellerData;
  }
  return null;
};

// Get all sellers for the admin panel
export const getSellers = async (): Promise<SellerData[]> => {
    const sellersCol = collection(db, 'sellers');
    const sellerSnapshot = await getDocs(sellersCol);
    const sellerList = sellerSnapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
    } as SellerData));
    return sellerList;
};

// Get all approved sellers for the customer view
export const getApprovedSellers = async (): Promise<SellerData[]> => {
    const sellersCol = collection(db, 'sellers');
    const q = query(sellersCol, where("approvalStatus", "==", "approved"));
    const sellerSnapshot = await getDocs(q);
    const sellerList = sellerSnapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
    } as SellerData));
    return sellerList;
}

// Update a seller's approval status
export const updateSellerStatus = async (uid: string, status: 'approved' | 'rejected') => {
    const sellerRef = doc(db, 'sellers', uid);
    await updateDoc(sellerRef, {
        approvalStatus: status
    });
};

// Save delivery partner data to Firestore
export const saveDeliveryPartnerData = async (uid: string, data: Omit<DeliveryPartnerData, 'uid' | 'approvalStatus' | 'submittedAt' | 'availability'>) => {
    const partnerRef = doc(db, 'delivery-partners', uid);
    await setDoc(partnerRef, {
        ...data,
        approvalStatus: 'pending',
        availability: 'offline', // Default to offline
        submittedAt: serverTimestamp(),
    }, { merge: true });
};

// Get a single delivery partner's data
export const getDeliveryPartnerData = async (uid: string): Promise<DeliveryPartnerData | null> => {
    const partnerRef = doc(db, 'delivery-partners', uid);
    const docSnap = await getDoc(partnerRef);
    if (docSnap.exists()) {
        return { uid, ...docSnap.data() } as DeliveryPartnerData;
    }
    return null;
};

// Get all delivery partners for the admin panel
export const getDeliveryPartners = async (): Promise<DeliveryPartnerData[]> => {
    const partnersCol = collection(db, 'delivery-partners');
    const partnerSnapshot = await getDocs(partnersCol);
    const partnerList = partnerSnapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
    } as DeliveryPartnerData));
    return partnerList;
};

// Update a delivery partner's approval status
export const updateDeliveryPartnerStatus = async (uid: string, status: 'approved' | 'rejected') => {
    const partnerRef = doc(db, 'delivery-partners', uid);
    await updateDoc(partnerRef, {
        approvalStatus: status
    });
};

// Update a delivery partner's availability
export const updateDeliveryPartnerAvailability = async (uid: string, availability: 'online' | 'offline') => {
    const partnerRef = doc(db, 'delivery-partners', uid);
    await updateDoc(partnerRef, { availability });
};


// Add a new serviceable location (pincode)
export const addServiceableLocation = async (pincode: string): Promise<void> => {
    const locationsRef = collection(db, 'serviceable_locations');
    
    if (!/^\d{6}$/.test(pincode)) {
        throw new Error("Invalid pincode format. Must be 6 digits.");
    }

    const q = query(locationsRef, where("pincode", "==", pincode));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        throw new Error(`Pincode ${pincode} already exists.`);
    }

    await addDoc(locationsRef, {
        pincode: pincode,
        createdAt: serverTimestamp(),
    });
};

// Get all serviceable locations
export const getServiceableLocations = async (): Promise<ServiceableLocation[]> => {
    const locationsRef = collection(db, 'serviceable_locations');
    const snapshot = await getDocs(locationsRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceableLocation));
};

// Delete a serviceable location
export const deleteServiceableLocation = async (id: string): Promise<void> => {
    const locationRef = doc(db, 'serviceable_locations', id);
    await deleteDoc(locationRef);
};

// Check if a given pincode is serviceable
export const isLocationServiceable = async (pincode: string): Promise<boolean> => {
    if (!pincode) return false;
    const locationsRef = collection(db, 'serviceable_locations');
    const q = query(locationsRef, where("pincode", "==", pincode));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
};

// Get orders for a specific seller
export const getOrdersBySeller = async (sellerUid: string): Promise<Order[]> => {
    const ordersCollection = collection(db, 'orders');
    const q = query(ordersCollection, where("sellerUid", "==", sellerUid));
    const orderSnapshot = await getDocs(q);
    if (orderSnapshot.empty) {
        return [];
    }
    const orderList = orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    return orderList.sort((a, b) => b.orderDate.seconds - a.orderDate.seconds);
};

// Get available orders for a given pincode
export const getAvailableOrders = async (pincode: string): Promise<Order[]> => {
    const ordersCollection = collection(db, 'orders');
    const q = query(
        ordersCollection, 
        where("pincode", "==", pincode), 
        where("status", "==", "Awaiting Delivery Partner")
    );
    const orderSnapshot = await getDocs(q);
    
    // Also filter by time locally to ensure we don't show expired requests
    const sixtySecondsAgo = Timestamp.now().seconds - 60;
    const orderList = orderSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Order))
        .filter(order => order.orderDate.seconds > sixtySecondsAgo);
    
    return orderList;
};


// Get orders for a specific delivery partner
export const getOrdersByDeliveryPartner = async (partnerId: string): Promise<Order[]> => {
    const ordersCollection = collection(db, 'orders');
    const q = query(ordersCollection, where("deliveryPartnerId", "==", partnerId));
    const orderSnapshot = await getDocs(q);
    const orderList = orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    return orderList.sort((a, b) => b.orderDate.seconds - a.orderDate.seconds);
};


// Get orders for a specific customer
export const getOrdersByCustomer = async (customerId: string): Promise<Order[]> => {
    const ordersCollection = collection(db, 'orders');
    const q = query(ordersCollection, where("customerId", "==", customerId));
    const orderSnapshot = await getDocs(q);
    if (orderSnapshot.empty) {
        return [];
    }
    const orderList = orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    // Sort orders by date, most recent first
    return orderList.sort((a, b) => b.orderDate.seconds - a.orderDate.seconds);
};

// Get a single order by its ID
export const getOrderById = async (orderId: string): Promise<Order | null> => {
  const orderRef = doc(db, "orders", orderId);
  const docSnap = await getDoc(orderRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Order;
  }
  return null;
}

// Update an order's status
export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
        status: status,
        updatedAt: serverTimestamp(),
    });
};

// Seller accepts an order
export const acceptOrderBySeller = async (orderId: string) => {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
        status: 'Awaiting Delivery Partner',
        sellerAccepted: true,
        updatedAt: serverTimestamp(),
    });
};


// Assign a delivery partner and update status (first-to-accept)
export const assignDeliveryPartnerToOrder = async (orderId: string, partnerId: string) => {
    const orderRef = doc(db, 'orders', orderId);
    
    // Use a transaction to ensure atomicity
    const batch = writeBatch(db);
    
    const orderSnap = await getDoc(orderRef);

    if (orderSnap.exists() && orderSnap.data().status === 'Awaiting Delivery Partner') {
        batch.update(orderRef, {
            deliveryPartnerId: partnerId,
            status: 'Processing',
            updatedAt: serverTimestamp(),
        });
        await batch.commit();
    } else {
         throw new Error("Order is no longer available. It may have been assigned to another partner.");
    }
};


// Create a new order
export const createOrder = async (
  customerId: string,
  cartItems: CartItem[],
  checkoutDetails: CheckoutDetails
): Promise<string> => {
  
  if (cartItems.length === 0) {
    throw new Error("Cart is empty");
  }

  const sellerUid = cartItems[0].product.sellerUid;
  const sellerData = await getSellerData(sellerUid);
  if (!sellerData) {
      throw new Error("Could not find seller information for this order.");
  }

  // Extract pincode from the shipping address
  const pincodeMatch = checkoutDetails.shippingAddress.match(/\b\d{6}\b/);
  if (!pincodeMatch) {
      throw new Error("Could not determine pincode from shipping address.");
  }
  const pincode = pincodeMatch[0];


  const deliveryFee = 40;
  const platformFee = 5;
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const totalAmount = subtotal + deliveryFee + platformFee;
  
  const orderItems: OrderItem[] = cartItems.map(item => ({
    productId: item.product.id,
    productName: item.product.productName,
    productImage: item.product.productImage,
    price: item.product.price,
    quantity: item.quantity
  }));

  const ordersCollection = collection(db, 'orders');
  const orderId = `${Date.now()}${Math.random().toString(36).substring(2, 7)}`.toUpperCase();

  const newOrder: Omit<Order, 'id'> = {
    orderId,
    customerId,
    customerName: checkoutDetails.customerName,
    customerPhone: checkoutDetails.customerPhone,
    items: orderItems,
    totalAmount,
    status: 'Pending Confirmation',
    orderDate: serverTimestamp() as Timestamp,
    shippingAddress: checkoutDetails.shippingAddress,
    pincode,
    pickupAddress: sellerData.address,
    sellerUid,
    sellerAccepted: false,
  };

  const docRef = await addDoc(ordersCollection, newOrder);
  return docRef.id;
};
