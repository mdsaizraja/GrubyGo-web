
'use client';

import { createContext, useEffect, useState, ReactNode } from 'react';
import {
  getAuth,
  onAuthStateChanged,
  User,
  GoogleAuthProvider,
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  ConfirmationResult,
} from 'firebase/auth';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

type UserType = 'customer' | 'seller' | 'delivery-partner' | 'admin' | null;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userType: UserType;
  setUserType: (type: UserType) => void;
  signInWithGoogle: (userType: UserType) => Promise<void>;
  signInWithPhoneNumber: (phoneNumber: string, appVerifier: RecaptchaVerifier | 'recaptcha-container') => Promise<ConfirmationResult>;
  confirmPhoneNumberSignIn: (confirmationResult: ConfirmationResult, otp: string, userType: UserType) => Promise<void>;
  signInWithEmail: (email: string, password: string, userType: UserType) => Promise<any>;
  signUpWithEmail: (email: string, password: string) => Promise<any>;
  logout: (redirectPath?: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const auth = getAuth(app);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserTypeState] = useState<UserType>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const storedUserType = sessionStorage.getItem('userType') as UserType;
    if (storedUserType) {
        setUserTypeState(storedUserType);
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        // If user logs out, clear the user type from state and storage
        setUserTypeState(null);
        sessionStorage.removeItem('userType');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const setUserType = (type: UserType) => {
      if (type) {
        sessionStorage.setItem('userType', type);
      } else {
        sessionStorage.removeItem('userType');
      }
      setUserTypeState(type);
  }

  const signInWithGoogle = async (type: UserType) => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      setUserType(type);
    } catch (error: any) {
       let description = error.message;
      if (error.code === 'auth/popup-closed-by-user') {
        description = 'Sign-in was cancelled. Please try again.';
      }
      toast({
        title: 'Authentication Error',
        description: description,
        variant: 'destructive',
      });
      console.error("Google Sign-In Error:", error);
      throw error;
    }
  };
  
  const signInWithPhoneNumber = (phoneNumber: string, appVerifier: RecaptchaVerifier | 'recaptcha-container') => {
    const phoneProvider = new PhoneAuthProvider(auth);
    return phoneProvider.verifyPhoneNumber(phoneNumber, appVerifier);
  };
  
  const confirmPhoneNumberSignIn = async (confirmationResult: ConfirmationResult, otp: string, userType: UserType) => {
      await confirmationResult.confirm(otp);
      setUserType(userType);
  }

  const signInWithEmail = async (email: string, password: string, type: UserType) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    setUserType(type);
    return result;
  };

  const signUpWithEmail = (email: string, password: string) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const logout = async (redirectPath: string = '/login') => {
    try {
      await signOut(auth);
      // setUserType(null) is called by onAuthStateChanged listener
      router.push(redirectPath);
      toast({ title: 'Logged Out', description: 'You have been successfully logged out.' });
    } catch (error: any) {
      toast({
        title: 'Logout Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const value = {
    user,
    loading,
    userType,
    setUserType,
    signInWithGoogle,
    signInWithPhoneNumber,
    confirmPhoneNumberSignIn,
    signInWithEmail,
    signUpWithEmail,
    logout,
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
}
