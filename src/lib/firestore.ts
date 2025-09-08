
import { db, storage } from './firebase';
import { doc, setDoc, getDoc, collection, getDocs, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export interface SellerData {
  uid: string;
  shopName: string;
  ownerName: string;
  category: string;
  phoneNumber: string;
  email: string;
  address: string;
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

  // Step 2: Compliance Info
  panNumber?: string;
  gstin?: string;
  photoId?: string; // Will store URL
  shopLicense?: string; // Will store URL
  selfie?: string; // Will store URL
  cancelledCheque?: string; // Will store URL

  // Step 3: Bank Details
  accountHolderName?: string;
  bankAccountNumber?: string;
  bankIfscCode?: string;
  bankName?: string;
  upiId?: string;

  // Step 4: Consent
  termsAccepted?: boolean;
}

// Upload a file to Firebase Storage and get the URL
export const uploadFile = async (file: File, path: string): Promise<string> => {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
};


// Save seller data to Firestore
export const saveSellerData = async (uid: string, data: Omit<SellerData, 'uid' | 'approvalStatus' | 'submittedAt'>) => {
  const sellerRef = doc(db, 'sellers', uid);
  // Explicitly remove undefined keys before sending to Firestore
  const cleanData: { [key: string]: any } = {};
  for (const key in data) {
    if ((data as any)[key] !== undefined) {
      cleanData[key] = (data as any)[key];
    }
  }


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
