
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

  const getAddressFromCoordinates = useCallback(async (latitude: number, longitude: number) => {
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
      
      setLocation(newLocation);
      
      // Check serviceability
      if (newLocation.pincode) {
        const serviceable = await isLocationServiceable(newLocation.pincode);
        setIsServiceable(serviceable);
        if (!serviceable) {
            setError("Sorry, we don't deliver to this location yet.");
            toast({
                title: "Outside Service Area",
                description: "We are expanding our services and hope to be in your area soon!",
                variant: 'destructive'
            });
        }
      } else {
        setIsServiceable(false);
        setError("Could not determine pincode for serviceability check.");
      }

    } catch (err) {
      console.error('Error fetching address:', err);
      setAddress('Could not retrieve address');
      setError('Could not retrieve address information.');
      setIsServiceable(false);
    }
  }, [toast]);

  const requestLocation = useCallback(() => {
    setError(null);
    setIsServiceable(null);
    setLoading(true);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      toast({
        title: 'Location Error',
        description: 'Geolocation is not supported by your browser.',
        variant: 'destructive',
      });
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getAddressFromCoordinates(latitude, longitude);
        setLoading(false);
        toast({ title: 'Location Updated', description: 'Your location has been successfully set.' });
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError('You denied the request for Geolocation.');
            break;
          case err.POSITION_UNAVAILABLE:
            setError('Location information is unavailable.');
            break;
          case err.TIMEOUT:
            setError('The request to get user location timed out.');
            break;
          default:
            setError('An unknown error occurred.');
            break;
        }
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
  // The UI will prompt the user.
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
