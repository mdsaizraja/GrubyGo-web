
'use client';

import { createContext, useState, useEffect, ReactNode, useCallback, useContext } from 'react';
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
        return { location: null, address: null, isServiceable: null };
    }
    try {
        const storedLocation = localStorage.getItem('userLocation');
        const storedAddress = localStorage.getItem('userAddress');
        const storedIsServiceable = localStorage.getItem('isServiceable');

        return {
            location: storedLocation ? JSON.parse(storedLocation) : null,
            address: storedAddress,
            isServiceable: storedIsServiceable ? JSON.parse(storedIsServiceable) : null,
        };
    } catch (e) {
        console.error("Failed to parse initial state from localStorage", e);
        return { location: null, address: null, isServiceable: null };
    }
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [isServiceable, setIsServiceable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  const checkServiceability = useCallback(async (pincode: string) => {
      try {
        const serviceable = await isLocationServiceable(pincode);
        setIsServiceable(serviceable);
        if (!serviceable) {
            setError("Sorry, we don't deliver to this location yet.");
        } else {
            setError(null);
        }
        localStorage.setItem('isServiceable', JSON.stringify(serviceable));
        return serviceable;
      } catch(e) {
        console.error("Failed to check serviceability", e);
        setIsServiceable(false);
        setError("Could not verify if this location is serviceable.");
        localStorage.setItem('isServiceable', JSON.stringify(false));
        return false;
      }
  }, []);

  useEffect(() => {
    const loadInitialData = async () => {
        const initialState = getInitialState();
        if (initialState.location) {
            setLocation(initialState.location);
            setAddress(initialState.address);
            if(initialState.location.pincode) {
                await checkServiceability(initialState.location.pincode);
            } else {
                setIsServiceable(false);
                setError("Pincode not found for this location.");
            }
        }
        setLoading(false);
    }
    loadInitialData();
  }, [checkServiceability]);


  const getAddressFromCoordinates = useCallback(async (latitude: number, longitude: number) => {
    setLoading(true);
    setError(null);
    setIsServiceable(null);
    
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
      if (!response.ok) throw new Error('Failed to fetch address.');
      
      const data = await response.json();
      
      // Preserve existing pincode if the new fetch doesn't provide one
      const existingPincode = location?.pincode;
      const newPincode = data.address?.postcode || existingPincode;

      const newLocation: Location = { latitude, longitude, pincode: newPincode };
      const fetchedAddress = data.display_name || 'Address not found';

      setAddress(fetchedAddress);
      localStorage.setItem('userAddress', fetchedAddress);
      
      if (newLocation.pincode) {
          await checkServiceability(newLocation.pincode);
      } else {
          setIsServiceable(false);
          setError("Pincode not found for this location.");
      }
       
      setLocation(newLocation); 
      localStorage.setItem('userLocation', JSON.stringify(newLocation));
      
    } catch (err) {
      console.error('Error fetching address:', err);
      setAddress('Could not retrieve address');
      setError('Could not retrieve address information.');
      setLocation(null);
      setIsServiceable(false);
      localStorage.removeItem('userLocation');
      localStorage.removeItem('userAddress');
      localStorage.removeItem('isServiceable');
    } finally {
        setLoading(false);
    }
  }, [checkServiceability, location]);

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
    loading,
    error,
    isServiceable,
    requestLocation,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}
