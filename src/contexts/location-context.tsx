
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
          setError("Service is not available for this pincode.");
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
        await checkServiceability(newPincode);
        setLoading(false);
    } else {
        setError("Invalid pincode format.");
        setIsServiceable(false);
    }
  }, [checkServiceability]);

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
            const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
            const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`);
            if (!response.ok) throw new Error('Failed to fetch address from Google Geocoding API.');
            
            const data = await response.json();
            if (data.status !== 'OK' || !data.results || data.results.length === 0) {
              throw new Error(data.error_message || 'No address found for your location.');
            }

            const fetchedAddress = data.results[0].formatted_address || 'Address not found';
            setAddress(fetchedAddress);
            localStorage.setItem('userAddress', fetchedAddress);

            // Attempt to find pincode from Google Geocoding response
            let foundPincode: string | null = null;
            const postalCodeComponent = data.results[0].address_components.find((component: any) =>
                component.types.includes("postal_code")
            );
            if (postalCodeComponent && /^\d{6}$/.test(postalCodeComponent.long_name)) {
                foundPincode = postalCodeComponent.long_name;
            } else {
                // Fallback to regex on full address if component is not found or invalid
                const pincodeMatch = fetchedAddress.match(/\b\d{6}\b/);
                if (pincodeMatch) {
                    foundPincode = pincodeMatch[0];
                }
            }

            if (foundPincode) {
                await setPincode(foundPincode);
                toast({ title: 'Location Updated', description: 'Your location has been successfully updated.' });
            } else {
                 // If no pincode from Google, use AI fallback
                toast({ title: 'Determining Pincode', description: 'Geocoding was inconclusive, using AI to find your pincode.' });
                const aiResult = await pincodeLookup({ latitude, longitude });
                if (aiResult.pincode) {
                    await setPincode(aiResult.pincode);
                    toast({ title: 'Location Updated', description: 'Your location has been successfully updated via AI.' });
                } else {
                    throw new Error("Could not automatically determine your pincode. Please set it manually.");
                }
            }
        } catch (err: any) {
            console.error('Error during location processing:', err);
            const errorMsg = err.message || 'Could not process your location. Please try again.';
            setError(errorMsg);
            setIsServiceable(false);
            toast({ title: 'Location Error', description: errorMsg, variant: 'destructive' });
        } finally {
            setLoading(false);
        }
      },
      (err) => {
        let errorMsg = 'An unknown error occurred.';
        switch (err.code) {
          case err.PERMISSION_DENIED:
            errorMsg = 'You denied the request for Geolocation. Please enable it in your browser settings.';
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
        toast({ title: 'Location Error', description: errorMsg, variant: 'destructive' });
      }
    );
  }, [toast, setPincode]);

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
