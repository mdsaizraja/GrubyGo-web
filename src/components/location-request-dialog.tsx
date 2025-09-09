
'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from './ui/button';
import { MapPin, Loader2 } from 'lucide-react';
import { useLocation } from '@/hooks/use-location';

export default function LocationRequestDialog({ isOpen }: { isOpen: boolean }) {
  const { requestLocation, loading, error, isServiceable } = useLocation();

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center justify-center text-center">
            <MapPin className="h-6 w-6 mr-2 text-primary" />
            Enable Location to Continue
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center pt-2">
            To provide you with the best delivery experience, we need to know where you are. Please allow location access to find shops and services near you.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
            <p className="text-sm text-center text-destructive bg-destructive/10 p-3 rounded-md">{error}</p>
        )}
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
      </AlertDialogContent>
    </AlertDialog>
  );
}
