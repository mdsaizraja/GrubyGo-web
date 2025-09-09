
'use client';

import { createContext, useState, useEffect, ReactNode, useCallback, useContext } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isLocationServiceable } from '@/lib/firestore';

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
        return;
    }
    try {
      const serviceable = await isLocationServiceable(pincodeToCheck);
      setIsServiceable(serviceable);
       if (!serviceable) {
            setError("Sorry, we don't deliver to this location yet.");
        } else {
            setError(null);
        }
      localStorage.setItem('isServiceable', JSON.stringify(serviceable));
    } catch (e) {
      console.error("Failed to check serviceability", e);
      setIsServiceable(false);
      setError("Could not verify if this location is serviceable.");
    }
  }, []);
  
  useEffect(() => {
    const loadInitialData = async () => {
        setLoading(true);
        let storedLocation: Location | null = null;
        let storedAddress: string | null = null;
        let storedPincode: string | null = null;

        try {
            const locItem = localStorage.getItem('userLocation');
            const addrItem = localStorage.getItem('userAddress');
            const pinItem = localStorage.getItem('userPincode');
            if (locItem) storedLocation = JSON.parse(locItem);
            if (addrItem) storedAddress = addrItem;
            if (pinItem) storedPincode = pinItem;
        } catch (e) {
            console.error("Failed to parse initial state from localStorage", e);
            localStorage.clear();
        }

        if (storedPincode) {
            setLocation(storedLocation);
            setAddress(storedAddress);
            setPincodeState(storedPincode);
            await checkServiceability(storedPincode);
        }
        setLoading(false);
    };

    loadInitialData();
  }, [checkServiceability]);


  const setPincode = useCallback(async (newPincode: string) => {
    if (/^\d{6}$/.test(newPincode)) {
        setPincodeState(newPincode);
        localStorage.setItem('userPincode', newPincode);
        await checkServiceability(newPincode);
        toast({ title: "Pincode Updated", description: `Serviceability checked for ${newPincode}.`});
    } else {
        toast({ title: "Invalid Pincode", description: "Please enter a valid 6-digit pincode.", variant: "destructive"});
    }
  }, [checkServiceability, toast]);


  const getAddressFromCoordinates = useCallback(async (latitude: number, longitude: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
      if (!response.ok) throw new Error('Failed to fetch address.');
      
      const data = await response.json();
      const fetchedAddress = data.display_name || 'Address not found';
      const fetchedPincode = data.address?.postcode || null;
      
      const newLocation: Location = { latitude, longitude };

      setLocation(newLocation);
      setAddress(fetchedAddress);
      localStorage.setItem('userLocation', JSON.stringify(newLocation));
      localStorage.setItem('userAddress', fetchedAddress);
      
      if (fetchedPincode) {
        await setPincode(fetchedPincode);
      } else {
        const existingPincode = localStorage.getItem('userPincode');
        if (existingPincode) {
            await checkServiceability(existingPincode);
        } else {
            setIsServiceable(false);
            setError("Could not determine your pincode. Please enter it manually.");
        }
      }
      
    } catch (err) {
      console.error('Error fetching address:', err);
      setAddress('Could not retrieve address');
      setError('Could not retrieve address information.');
      setIsServiceable(false);
    } finally {
        setLoading(false);
    }
  }, [checkServiceability, setPincode]);
  
  const requestLocation = useCallback(() => {
    setError(null);
    setLoading(true);

    if (!navigator.geolocation) {
      const errorMsg = 'Geolocation is not supported by your browser.';
      setError(errorMsg);
      toast({ title: 'Location Error', description: errorMsg, variant: 'destructive' });
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getAddressFromCoordinates(latitude, longitude).then(() => {
            toast({ title: 'Location Updated', description: 'Your location has been successfully set.' });
        });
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
        toast({
          title: 'Location Error',
          description: 'Could not get your location. Please allow access in your browser settings or enter a pincode manually.',
          variant: 'destructive',
        });
        setLoading(false);
      }
    );
  }, [toast, getAddressFromCoordinates]);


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
