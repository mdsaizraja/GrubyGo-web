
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

        let extractedPincode: string | null = null;
        let fetchedAddress: string | null = null;
        let googleApiFailed = false;

        // Step 1: Try getting address and pincode from Google Geocoding API
        try {
            const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
            if (!apiKey) {
                console.warn("Google Maps API key is not configured. Falling back to AI pincode lookup.");
                googleApiFailed = true;
            } else {
                const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`);
                const data = await response.json();

                if (data.status !== 'OK' || !data.results || data.results.length === 0) {
                     throw new Error(data.error_message || 'Google Geocoding failed.');
                }
                
                const result = data.results[0];
                fetchedAddress = result.formatted_address || 'Address not found';
                
                const postalCodeComponent = result.address_components.find((component: any) =>
                  component.types.includes("postal_code")
                );
                
                const pincodeFromGoogle = postalCodeComponent ? postalCodeComponent.long_name : null;
                if (pincodeFromGoogle && /^\d{6}$/.test(pincodeFromGoogle)) {
                    extractedPincode = pincodeFromGoogle;
                }
            }
        } catch (err: any) {
            console.error('Google Geocoding API error:', err.message);
            toast({ title: 'Notice', description: 'Could not fetch address from Google. Using alternative method.', variant: 'default'});
            googleApiFailed = true;
        }

        // Step 2: Fallback to AI if Google API failed or didn't return a valid pincode
        if (!extractedPincode) {
            toast({ title: 'Finding Pincode', description: 'Using AI to determine your pincode for better accuracy.' });
            try {
                const aiResult = await pincodeLookup({ latitude, longitude });
                if (aiResult.pincode && /^\d{6}$/.test(aiResult.pincode)) {
                    extractedPincode = aiResult.pincode;
                } else {
                    throw new Error("AI returned an invalid pincode format.");
                }
            } catch (aiErr: any) {
                console.error("AI Pincode lookup error:", aiErr);
                const errorMsg = "Could not determine your pincode. Please set it manually.";
                setError(errorMsg);
                setIsServiceable(false);
                toast({ title: 'Pincode Error', description: errorMsg, variant: 'destructive' });
                setLoading(false);
                return; // Stop execution if we can't get a pincode
            }
        }

        // Step 3: Set state with the data we have
        if (fetchedAddress) {
            setAddress(fetchedAddress);
            localStorage.setItem('userAddress', fetchedAddress);
        } else {
            // If Google API failed completely, we won't have an address
            setAddress(`Location @ ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        }

        if (extractedPincode) {
            await setPincode(extractedPincode);
            toast({ title: 'Location Updated', description: `Serviceability checked for pincode ${extractedPincode}.` });
        }
        
        setLoading(false);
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
