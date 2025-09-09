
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
    if (manualPincode.length === 6) {
        setPincode(manualPincode);
    }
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
            To provide you with the best delivery experience, we need to know where you are. Please allow location access.
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        {error && (
            <div className="text-sm text-center text-destructive bg-destructive/10 p-3 rounded-md">
                <p className="font-semibold">Automatic detection failed</p>
                <p>{error}</p>
                 <form onSubmit={handleManualPincodeSubmit} className="space-y-2 pt-3 text-left">
                    <Label htmlFor="pincode" className="text-foreground">Enter your pincode manually:</Label>
                    <div className="flex gap-2">
                        <Input
                            id="pincode"
                            value={manualPincode}
                            onChange={(e) => setManualPincode(e.target.value.replace(/\D/g, ''))}
                            maxLength={6}
                            placeholder="6-digit pincode"
                            required
                        />
                        <Button type="submit" disabled={loading}>
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Go"}
                        </Button>
                    </div>
                </form>
            </div>
        )}

        <AlertDialogFooter className="sm:justify-center mt-2">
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
              Use Current Location
            </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
