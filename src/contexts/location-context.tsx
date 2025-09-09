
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

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<Location | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [isServiceable, setIsServiceable] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  // This callback performs the actual check against Firestore
  const checkServiceability = useCallback(async (pincode: string) => {
      setLoading(true);
      try {
        const serviceable = await isLocationServiceable(pincode);
        setIsServiceable(serviceable);
        if (!serviceable) {
            setError("Sorry, we don't deliver to this location yet.");
        } else {
            setError(null);
        }
      } catch (e) {
          console.error("Serviceability check failed", e);
          setIsServiceable(false);
          setError("Could not verify serviceability for this location.");
      } finally {
          setLoading(false);
      }
  }, []);

  // This effect triggers the check whenever the location (and its pincode) changes
  useEffect(() => {
    if (location?.pincode) {
        checkServiceability(location.pincode);
    } else {
        // If we have a location but no pincode, it's not serviceable.
        // If we have no location at all, serviceability is unknown.
        setIsServiceable(location ? false : null);
    }
  }, [location, checkServiceability]);


  const getAddressFromCoordinates = useCallback(async (latitude: number, longitude: number) => {
    setLoading(true);
    // Reset serviceability status while fetching new address
    setIsServiceable(null);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
      if (!response.ok) {
        throw new Error('Failed to fetch address.');
      }
      const data = await response.json();
      
      const newLocation: Location = { latitude, longitude };
      if (data.address?.postcode) {
          newLocation.pincode = data.address.postcode;
      }
       
      if (data.display_name) {
        setAddress(data.display_name);
      } else {
        setAddress('Address not found');
      }
      
      // Setting location here will trigger the useEffect above to check serviceability
      setLocation(newLocation); 
      
    } catch (err) {
      console.error('Error fetching address:', err);
      setAddress('Could not retrieve address');
      setError('Could not retrieve address information.');
      setIsServiceable(false);
      setLocation(null);
    } finally {
        setLoading(false);
    }
  }, []);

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
        getAddressFromCoordinates(latitude, longitude);
        toast({ title: 'Location Updated', description: 'Your location has been successfully set.' });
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
  
  // On initial load, we don't request location automatically.
  // The UI will prompt the user if no location is available.
  useEffect(() => {
    setLoading(false);
  }, [])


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
