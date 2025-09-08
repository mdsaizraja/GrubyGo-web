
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
