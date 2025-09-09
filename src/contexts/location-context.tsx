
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
        setLocation(newLocation);
        localStorage.setItem('userLocation', JSON.stringify(newLocation));
        
        try {
            toast({ title: 'Fetching Location...', description: 'Determining your address and pincode.'});
            
            // Use AI to get a reliable pincode
            const { pincode: fetchedPincode } = await pincodeLookup({ latitude, longitude });
            
            if (!/^\d{6}$/.test(fetchedPincode)) {
                throw new Error("AI failed to return a valid pincode.");
            }

            // Fetch human-readable address separately
            let fetchedAddress = `Pincode: ${fetchedPincode}`; // Fallback address
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await response.json();
                if (data.display_name) {
                    fetchedAddress = data.display_name;
                }
            } catch (nominatimErr) {
                console.warn("Could not fetch human-readable address, using pincode as fallback.", nominatimErr);
            }
            
            setAddress(fetchedAddress);
            localStorage.setItem('userAddress', fetchedAddress);
            
            setPincodeState(fetchedPincode);
            localStorage.setItem('userPincode', fetchedPincode);
            
            await checkServiceability(fetchedPincode);
            toast({ title: 'Location Updated', description: `Serviceability checked for pincode ${fetchedPincode}.` });

        } catch (apiErr: any) {
            console.error("Pincode lookup or geocoding error:", apiErr);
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
      },
      {
        enableHighAccuracy: true, // Request the most accurate location possible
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
        }
      } catch (err) {
        console.error("Initialization error:", err);
        setError("Could not initialize location settings.");
        setIsServiceable(false);
      } finally {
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
