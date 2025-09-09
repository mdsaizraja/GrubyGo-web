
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

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        const storedPincode = localStorage.getItem('userPincode');
        if (storedPincode) {
          const serviceable = await isLocationServiceable(storedPincode);
          setIsServiceable(serviceable);
          setPincodeState(storedPincode);
          
          const storedLocation = localStorage.getItem('userLocation');
          if (storedLocation) setLocation(JSON.parse(storedLocation));
          
          const storedAddress = localStorage.getItem('userAddress');
          if (storedAddress) setAddress(storedAddress);

        }
      } catch (e) {
        console.error("Failed to initialize location from localStorage", e);
        // Clear potentially corrupted storage
        localStorage.removeItem('userPincode');
        localStorage.removeItem('userLocation');
        localStorage.removeItem('userAddress');
        setIsServiceable(false);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const checkServiceability = useCallback(async (pincodeToCheck: string) => {
    try {
      const serviceable = await isLocationServiceable(pincodeToCheck);
      setIsServiceable(serviceable);
      if (!serviceable) {
        setError("Service is not available in this area.");
      } else {
        setError(null);
      }
      return serviceable;
    } catch (e) {
      console.error("Failed to check serviceability", e);
      setIsServiceable(false);
      setError("Could not verify if this location is serviceable.");
      return false;
    }
  }, []);
  
  const setPincode = useCallback(async (newPincode: string) => {
    if (/^\d{6}$/.test(newPincode)) {
        setLoading(true);
        setError(null);
        await checkServiceability(newPincode);
        setPincodeState(newPincode);
        localStorage.setItem('userPincode', newPincode);
        toast({ title: "Pincode Updated", description: `Serviceability checked for ${newPincode}.`});
        setLoading(false);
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
        setError("Could not determine your pincode automatically. Please enter it manually.");
        setIsServiceable(false);
      }
    } catch (err) {
      console.error('Error fetching address:', err);
      setError('Could not retrieve address information. Please try entering your pincode manually.');
      setIsServiceable(false);
    } finally {
      setLoading(false);
    }
  }, [setPincode]);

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
      (position) => {
        const { latitude, longitude } = position.coords;
        getAddressFromCoordinates(latitude, longitude).then(() => {
            toast({ title: 'Location Updated', description: 'Your location has been successfully updated.' });
        });
      },
      (err) => {
        let errorMsg = 'An unknown error occurred.';
        switch (err.code) {
          case err.PERMISSION_DENIED:
            errorMsg = 'You denied the request for Geolocation. Please enter your pincode manually.';
            break;
          case err.POSITION_UNAVAILABLE:
            errorMsg = 'Location information is unavailable. Please enter your pincode manually.';
            break;
          case err.TIMEOUT:
            errorMsg = 'The request to get user location timed out. Please enter your pincode manually.';
            break;
        }
        setError(errorMsg);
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

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
