
'use client';

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { useLocation } from '@/hooks/use-location';

export default function LocationRequestDialog({ isOpen }: { isOpen: boolean }) {
  const { requestLocation, setPincode, loading, error } = useLocation();
  const [manualPincode, setManualPincode] = useState('');

  const showManualInput = !!error;

  const handleManualPincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPincode(manualPincode);
  }

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center justify-center text-center">
            <MapPin className="h-6 w-6 mr-2 text-primary" />
            Enable Location to Continue
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center pt-2">
            To provide you with the best delivery experience, we need to know where you are. Please allow location access or enter your pincode.
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        {error && (
            <p className="text-sm text-center text-destructive bg-destructive/10 p-3 rounded-md">{error}</p>
        )}

        {showManualInput ? (
          <form onSubmit={handleManualPincodeSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="pincode">6-Digit Pincode</Label>
              <Input
                id="pincode"
                value={manualPincode}
                onChange={(e) => setManualPincode(e.target.value.replace(/\D/g, ''))}
                maxLength={6}
                placeholder="Enter your pincode"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Check Serviceability
            </Button>
            <Button type="button" variant="link" className="w-full" onClick={requestLocation}>Try again with GPS</Button>
          </form>
        ) : (
          <AlertDialogFooter className="sm:justify-center">
            <Button
              onClick={requestLocation}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <MapPin className="mr-2 h-4 w-4" />
              )}
              Allow Location Access
            </Button>
          </AlertDialogFooter>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
