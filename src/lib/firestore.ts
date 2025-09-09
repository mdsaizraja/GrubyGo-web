
import { db, storage } from './firebase';
import { doc, setDoc, getDoc, collection, getDocs, updateDoc, serverTimestamp, Timestamp, addDoc, query, where } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export interface SellerData {
  uid: string;
  shopName: string;
  ownerName: string;
  category: 'grocery' | 'food' | 'pharmacy' | 'electronics' | string;
  phoneNumber: string;
  email: string;
  address: string;
  latitude: number;
  longitude: number;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  submittedAt: Timestamp;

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
    aadhaarCardUrl: string;
    drivingLicenseUrl: string;
    approvalStatus: 'pending' | 'approved' | 'rejected';
    submittedAt: Timestamp;
    termsAccepted: boolean;
}

// Product Base Interface
export interface ProductBase {
    id?: string;
    sellerUid: string;
    productName: string;
    price: number;
    productImage: string;
    stockQuantity?: number;
    shortDescription?: string;
    createdAt: Timestamp;
    category: 'grocery' | 'electronics' | 'food' | 'pharmacy';
}

// Grocery Product
export interface GroceryProduct extends ProductBase {
    category: 'grocery';
    unitOfMeasure: string; // e.g., gm, kg, piece
}

// Electronics Product
export interface ElectronicsProduct extends ProductBase {
    category: 'electronics';
    subcategory: string; // e.g., Mobile, Accessories
    brand: string;
    warrantyPeriod: string; // e.g., 1 year
}

// Food Product
export interface FoodProduct extends ProductBase {
    category: 'food';
    restaurantName: string;
    cuisine: string;
    unitOfMeasure?: string; // e.g., for 1, for 2, 500g
    availability: ('breakfast' | 'lunch' | 'dinner')[];
}

// Pharmacy Product
export interface PharmacyProduct extends ProductBase {
    category: 'pharmacy';
    subcategory: string; // e.g., OTC, Prescription
    prescriptionRequired: boolean;
    manufacturer: string;
}

export type Product = GroceryProduct | ElectronicsProduct | FoodProduct | PharmacyProduct;


// Order Interface
export interface Order {
    id: string;
    orderId: string;
    customerName: string;
    date: Timestamp;
    amount: number;
    status: 'Processing' | 'Delivered' | 'Cancelled';
    sellerUid: string;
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

// Get products by category for the customer view
export const getProductsByCategory = async (category: string): Promise<Product[]> => {
    const productsCollection = collection(db, 'products');
    const q = query(productsCollection, where("category", "==", category));
    const productSnapshot = await getDocs(q);
    const productList = productSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Product));
    return productList;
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

// Get orders for a specific seller
export const getOrdersBySeller = async (sellerUid: string): Promise<Order[]> => {
    // This is a placeholder. In a real app, you would have an 'orders' collection.
    // To make the dashboard functional, we'll return some mock data.
    // In a future step, you could implement a full orders system.
    console.log(`Fetching orders for seller: ${sellerUid}`);
    const mockOrders: Order[] = [
        { id: '1', orderId: "#GRB-89345", customerName: "Rohan Sharma", date: Timestamp.fromDate(new Date("2024-07-28")), amount: 850, status: "Delivered", sellerUid },
        { id: '2', orderId: "#GRB-89344", customerName: "Priya Singh", date: Timestamp.fromDate(new Date("2024-07-28")), amount: 1200, status: "Delivered", sellerUid },
        { id: '3', orderId: "#GRB-89343", customerName: "Amit Patel", date: Timestamp.fromDate(new Date("2024-07-27")), amount: 450, status: "Processing", sellerUid },
        { id: '4', orderId: "#GRB-89342", customerName: "Sneha Reddy", date: Timestamp.fromDate(new Date("2024-07-27")), amount: 2100, status: "Delivered", sellerUid },
        { id: '5', orderId: "#GRB-89341", customerName: "Vikram Kumar", date: Timestamp.fromDate(new Date("2024-07-26")), amount: 600, status: "Cancelled", sellerUid },
    ];
    // In a real implementation, you would query Firestore like this:
    // const ordersCollection = collection(db, 'orders');
    // const q = query(ordersCollection, where("sellerUid", "==", sellerUid));
    // const orderSnapshot = await getDocs(q);
    // const orderList = orderSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    // return orderList;
    return Promise.resolve(mockOrders.filter(o => o.sellerUid === sellerUid));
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

// Update a seller's approval status
export const updateSellerStatus = async (uid: string, status: 'approved' | 'rejected') => {
    const sellerRef = doc(db, 'sellers', uid);
    await updateDoc(sellerRef, {
        approvalStatus: status
    });
};

// Save delivery partner data to Firestore
export const saveDeliveryPartnerData = async (uid: string, data: Omit<DeliveryPartnerData, 'uid' | 'approvalStatus' | 'submittedAt'>) => {
    const partnerRef = doc(db, 'delivery-partners', uid);
    await setDoc(partnerRef, {
        ...data,
        approvalStatus: 'pending',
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

    