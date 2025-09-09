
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
import { MapPin, Loader2, ArrowRight } from 'lucide-react';
import { useLocation } from '@/hooks/use-location';

export default function LocationRequestDialog({ isOpen, onOpenChange }: { isOpen: boolean, onOpenChange: (open: boolean) => void }) {
  const { requestLocation, setPincode, loading, error } = useLocation();
  const [manualPincode, setManualPincode] = useState('');

  const handleManualPincodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (manualPincode.length === 6) {
        await setPincode(manualPincode);
        onOpenChange(false); // Close dialog on success
    }
  }

  const handleCurrentLocationClick = async () => {
    await requestLocation();
    onOpenChange(false); // Close dialog after action
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Where should we deliver?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center pt-2">
            Enter your pincode to check for serviceability and see products available in your area.
          </AlertDialogDescription>
        </AlertDialogHeader>
        
         <form onSubmit={handleManualPincodeSubmit} className="space-y-4 pt-3 text-left">
            <div className="space-y-2">
                <Label htmlFor="pincode" className="text-foreground">Enter your 6-digit pincode</Label>
                <div className="flex gap-2">
                    <Input
                        id="pincode"
                        value={manualPincode}
                        onChange={(e) => setManualPincode(e.target.value.replace(/\D/g, ''))}
                        maxLength={6}
                        placeholder="e.g., 110001"
                        required
                        className="h-11 text-base"
                    />
                    <Button type="submit" disabled={loading || manualPincode.length !== 6} size="icon" className="h-11 w-11 shrink-0">
                        {loading && manualPincode ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
                    </Button>
                </div>
            </div>
            {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
            )}
        </form>

        <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
        </div>

        <AlertDialogFooter className="sm:justify-center">
            <Button
              variant="outline"
              onClick={handleCurrentLocationClick}
              disabled={loading}
              className="w-full"
            >
              {loading && !manualPincode ? (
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
