
'use client';

import { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isLocationServiceable } from '@/lib/firestore';

interface Location {
  latitude: number;
  longitude: number;
  pincode?: string;
}

interface LocationContextType {
  location: Location | null;
  address: string | null;
  loading: boolean;
  error: string | null;
  isServiceable: boolean | null;
  requestLocation: () => void;
}

export const LocationContext = createContext<LocationContextType | undefined>(undefined);

const getInitialState = () => {
    if (typeof window === 'undefined') {
        return { location: null, address: null, isServiceable: null, loading: true };
    }
    try {
        const storedLocation = localStorage.getItem('userLocation');
        const storedAddress = localStorage.getItem('userAddress');
        const storedIsServiceable = localStorage.getItem('isServiceable');

        return {
            location: storedLocation ? JSON.parse(storedLocation) : null,
            address: storedAddress,
            isServiceable: storedIsServiceable ? JSON.parse(storedIsServiceable) : null,
            loading: !storedLocation, // If no location, we are in a loading/requesting state
        };
    } catch (e) {
        return { location: null, address: null, isServiceable: null, loading: true };
    }
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location | null>(getInitialState().location);
  const [address, setAddress] = useState<string | null>(getInitialState().address);
  const [isServiceable, setIsServiceable] = useState<boolean | null>(getInitialState().isServiceable);
  const [loading, setLoading] = useState(getInitialState().loading);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  const checkServiceability = useCallback(async (pincode: string) => {
      const serviceable = await isLocationServiceable(pincode);
      setIsServiceable(serviceable);
      if (!serviceable) {
          setError("Sorry, we don't deliver to this location yet.");
      } else {
          setError(null);
      }
      return serviceable;
  }, []);

  useEffect(() => {
    // Re-validate serviceability on mount if pincode exists
    if (location?.pincode) {
        checkServiceability(location.pincode);
    }
  }, []); // Run only once on mount to re-validate stored pincode

  useEffect(() => {
      // Save to localStorage whenever these values change
      if(location) localStorage.setItem('userLocation', JSON.stringify(location)); else localStorage.removeItem('userLocation');
      if(address) localStorage.setItem('userAddress', address); else localStorage.removeItem('userAddress');
      if(isServiceable !== null) localStorage.setItem('isServiceable', JSON.stringify(isServiceable)); else localStorage.removeItem('isServiceable');

  }, [location, address, isServiceable]);


  const getAddressFromCoordinates = useCallback(async (latitude: number, longitude: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
      if (!response.ok) throw new Error('Failed to fetch address.');
      
      const data = await response.json();
      const newLocation: Location = { latitude, longitude };
      
      if (data.address?.postcode) {
          newLocation.pincode = data.address.postcode;
          await checkServiceability(data.address.postcode);
      } else {
          setIsServiceable(false);
          setError("Pincode not found for this location.");
      }
       
      setAddress(data.display_name || 'Address not found');
      setLocation(newLocation); 
      
    } catch (err) {
      console.error('Error fetching address:', err);
      setAddress('Could not retrieve address');
      setError('Could not retrieve address information.');
      setLocation(null);
      setIsServiceable(false);
    } finally {
        setLoading(false);
    }
  }, [checkServiceability]);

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
          description: 'Could not get your location. Please allow access in your browser settings.',
          variant: 'destructive',
        });
        setLoading(false);
      }
    );
  }, [toast, getAddressFromCoordinates]);


  const value = {
    location,
    address,
    loading: loading,
    error,
    isServiceable,
    requestLocation,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}
