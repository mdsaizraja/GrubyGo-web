
import { db } from './firebase';
import { doc, setDoc, getDoc, collection, getDocs, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

export interface SellerData {
  uid: string;
  shopName: string;
  ownerName: string;
  category: string;
  phoneNumber: string;
  email: string;
  address: string;
  gstNumber?: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  submittedAt: Timestamp;

  // Category specific fields
  cuisineType?: string;
  openingTime?: string;
  closingTime?: string;
  closedDays?: string;
  groceryTypes?: string;
  deliveryOptions?: string;
  licenseNumber?: string;
  services?: string;
}

// Save seller data to Firestore
export const saveSellerData = async (uid: string, data: Omit<SellerData, 'uid' | 'approvalStatus' | 'submittedAt'>) => {
  const sellerRef = doc(db, 'sellers', uid);
  // Explicitly remove undefined keys before sending to Firestore
  const cleanData = Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== undefined && v !== ''));

  await setDoc(sellerRef, {
    ...cleanData,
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
