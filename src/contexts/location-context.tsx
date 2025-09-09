
'use client';

import { createContext, useState, useEffect, ReactNode, useCallback, useContext } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isLocationServiceable } from '@/lib/firestore';
import { pincodeLookup } from '@/ai/flows/pincode-lookup';

interface Location {
  latitude: number;
  longitude: number;
}

interface LocationContextType {
  location: Location | null;
  address: string | null;
  pincode: string | null;
  loading: boolean;
  error: string | null;
  isServiceable: boolean | null;
  requestLocation: () => void;
  setPincode: (pincode: string) => Promise<void>;
}

export const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [pincode, setPincodeState] = useState<string | null>(null);
  const [isServiceable, setIsServiceable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const checkServiceability = useCallback(async (pincodeToCheck: string | null) => {
    if (!pincodeToCheck) {
      setIsServiceable(false);
      return false;
    }
    setLoading(true);
    try {
      const serviceable = await isLocationServiceable(pincodeToCheck);
      setIsServiceable(serviceable);
       if (!serviceable) {
          setError("Sorry, we don't deliver to this pincode yet.");
       } else {
          setError(null);
       }
      return serviceable;
    } catch (e) {
      console.error("Failed to check serviceability", e);
      setIsServiceable(false);
      setError("Could not verify if this location is serviceable.");
      return false;
    } finally {
        setLoading(false);
    }
  }, []);

  const setPincode = useCallback(async (newPincode: string) => {
    if (/^\d{6}$/.test(newPincode)) {
        setLoading(true);
        setError(null);
        setPincodeState(newPincode);
        localStorage.setItem('userPincode', newPincode);
        
        // When setting pincode manually, clear precise coordinates
        localStorage.removeItem('userLocation');
        setLocation(null);
        
        const newAddress = `Pincode: ${newPincode}`;
        setAddress(newAddress);
        localStorage.setItem('userAddress', newAddress);

        await checkServiceability(newPincode);
        setLoading(false);
    } else {
        toast({ title: "Invalid Pincode", description: "Please enter a valid 6-digit pincode.", variant: "destructive" });
    }
  }, [checkServiceability, toast]);

  const requestLocation = useCallback(() => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      const errorMsg = 'Geolocation is not supported by your browser.';
      setError(errorMsg);
      toast({ title: 'Location Error', description: errorMsg, variant: 'destructive' });
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation: Location = { latitude, longitude };
        
        try {
            toast({ title: 'Getting Pincode', description: 'Using AI to determine your pincode for better accuracy.'});
            const aiResult = await pincodeLookup({ latitude, longitude });
            if (aiResult.pincode && /^\d{6}$/.test(aiResult.pincode)) {
                
                setLocation(newLocation);
                localStorage.setItem('userLocation', JSON.stringify(newLocation));

                setPincodeState(aiResult.pincode);
                localStorage.setItem('userPincode', aiResult.pincode);

                const fetchedAddress = `Near you (Pincode: ${aiResult.pincode})`;
                setAddress(fetchedAddress);
                localStorage.setItem('userAddress', fetchedAddress);

                await checkServiceability(aiResult.pincode);
                
                toast({ title: 'Location Updated', description: `Serviceability checked for pincode ${aiResult.pincode}.` });
            } else {
                throw new Error("AI returned an invalid pincode format.");
            }
        } catch (aiErr: any) {
            console.error("AI Pincode lookup error:", aiErr);
            const errorMsg = "Could not determine your pincode automatically. Please enter it manually.";
            setError(errorMsg);
            setIsServiceable(false);
            toast({ title: 'Pincode Error', description: errorMsg, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
      },
      (err) => {
        let errorMsg = 'An unknown error occurred.';
        switch (err.code) {
          case err.PERMISSION_DENIED:
            errorMsg = 'You denied the request for Geolocation.';
            break;
          case err.POSITION_UNAVAILABLE:
            errorMsg = 'Location information is unavailable.';
            break;
          case err.TIMEOUT:
            errorMsg = 'The request to get user location timed out.';
            break;
        }
        setError(errorMsg);
        setIsServiceable(false);
        setLoading(false);
        toast({ title: 'Location Error', description: `${errorMsg} Please enter your pincode manually.`, variant: 'destructive' });
      }
    );
  }, [toast, checkServiceability]);
  
  useEffect(() => {
    const initializeLocation = async () => {
      setLoading(true);
      try {
        const storedPincode = localStorage.getItem('userPincode');
        if (storedPincode) {
          setPincodeState(storedPincode);
          
          const storedLocation = localStorage.getItem('userLocation');
          if (storedLocation) setLocation(JSON.parse(storedLocation));

          const storedAddress = localStorage.getItem('userAddress');
          if (storedAddress) setAddress(storedAddress);
          
          await checkServiceability(storedPincode);
        } else {
            // If no pincode, we just wait for user interaction, so we are not "loading"
            setLoading(false);
        }
      } catch (err) {
        console.error("Initialization error:", err);
        setError("Could not initialize location settings.");
        setIsServiceable(false);
        setLoading(false);
      }
    };
    initializeLocation();
  }, [checkServiceability]);

  const value = {
    location,
    address,
    pincode,
    loading,
    error,
    isServiceable,
    requestLocation,
    setPincode
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
