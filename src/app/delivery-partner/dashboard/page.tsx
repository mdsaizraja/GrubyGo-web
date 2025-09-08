
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, User, Phone, MapPin, FileText, Bike, Hourglass, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from '@/hooks/use-location';
import { saveDeliveryPartnerData, getDeliveryPartnerData, uploadFile, type DeliveryPartnerData } from '@/lib/firestore';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

function FileInput({ id, label, required, onChange, fileName }: { id: string; label: string; required?: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; fileName?: string; }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive">*</span>}</Label>
      <Input id={id} type="file" onChange={onChange} required={required} className="file:text-primary file:font-medium" />
      {fileName && <p className="text-sm text-muted-foreground break-words">Selected: <span className="font-medium text-foreground">{fileName}</span></p>}
    </div>
  );
}


function OnboardingForm({ user, onSave }: { user: any, onSave: () => void }) {
  const { toast } = useToast();
  const { location, address, requestLocation, loading: locationLoading, error: locationError } = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [latitude, setLatitude] = useState<number | string>('');
  const [longitude, setLongitude] = useState<number | string>('');
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [dlFile, setDlFile] = useState<File | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);

  useEffect(() => {
    if (location && address) {
      setFormAddress(address);
      setLatitude(location.latitude);
      setLongitude(location.longitude);
      toast({ title: 'Location Captured', description: 'Address and coordinates have been populated.' });
    }
  }, [location, address, toast]);

  const validateForm = () => {
    const requiredFields: { [key: string]: any } = {
      'Full Name': name,
      'Age': age,
      'Phone Number': phoneNumber,
      'Address': formAddress,
      'Aadhaar Card': aadhaarFile,
      'Driving License': dlFile,
    };
    
    for (const [fieldName, value] of Object.entries(requiredFields)) {
        if (!value) {
            toast({ title: 'Missing Information', description: `Please provide the '${fieldName}'.`, variant: 'destructive' });
            return false;
        }
    }
     if (phoneNumber.length !== 10) {
      toast({title: "Invalid Phone Number", description: "Please enter a 10-digit phone number.", variant: "destructive"});
      return false;
    }
    if (Number(age) < 18) {
      toast({title: "Invalid Age", description: "You must be at least 18 years old.", variant: "destructive"});
      return false;
    }
    if (!termsAccepted) {
      toast({ title: 'Acceptance Required', description: 'You must accept the terms and conditions.', variant: 'destructive' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    toast({ title: 'Submitting Application...', description: 'Please wait while we upload your documents.' });
    
    try {
        const aadhaarUrl = await uploadFile(aadhaarFile!, `delivery-partners/${user.uid}/aadhaar-${aadhaarFile!.name}`);
        const dlUrl = await uploadFile(dlFile!, `delivery-partners/${user.uid}/dl-${dlFile!.name}`);
        
        const dataToSave: Omit<DeliveryPartnerData, 'uid' | 'approvalStatus' | 'submittedAt'> = {
            name,
            age: Number(age),
            phoneNumber: `+91${phoneNumber}`,
            email: user.email!,
            address: formAddress,
            latitude: Number(latitude),
            longitude: Number(longitude),
            aadhaarCardUrl: aadhaarUrl,
            drivingLicenseUrl: dlUrl,
            termsAccepted,
        };
        
        await saveDeliveryPartnerData(user.uid, dataToSave);
        toast({ title: 'Application Submitted', description: 'Your application is now under review.' });
        onSave();

    } catch (error) {
      console.error('Error submitting application:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({ title: 'Submission Error', description: `Failed to submit application. ${errorMessage}`, variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl shadow-lg">
      <CardHeader>
        <CardTitle>Become a Delivery Partner</CardTitle>
        <CardDescription>Fill out the form below to start your application.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" value={age} onChange={e => setAge(e.target.value)} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="flex items-center rounded-md border border-input focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                <Phone className="h-4 w-4 text-muted-foreground mx-3" />
                <span className="pr-2 text-sm text-muted-foreground border-r">+91</span>
                <Input
                  id="phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => {
                    const numericValue = e.target.value.replace(/\D/g, '');
                    if (numericValue.length <= 10) {
                      setPhoneNumber(numericValue);
                    }
                  }}
                  required
                  className="pl-4 w-full h-auto py-2 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0"
                  maxLength={10}
                />
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">Full Address</Label>
                <Textarea id="address" value={formAddress} onChange={e => setFormAddress(e.target.value)} required />
                {locationError && <p className="text-xs text-destructive mt-1">{locationError}</p>}
                <Button type="button" variant="outline" onClick={requestLocation} disabled={locationLoading}>
                    {locationLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MapPin className="mr-2 h-4 w-4" />}
                    Fetch Current Location
                </Button>
            </div>
            <FileInput id="aadhaar" label="Aadhaar Card" required onChange={e => setAadhaarFile(e.target.files?.[0] || null)} fileName={aadhaarFile?.name} />
            <FileInput id="dl" label="Driving License (DL)" required onChange={e => setDlFile(e.target.files?.[0] || null)} fileName={dlFile?.name} />
          </div>

          <div className="flex items-start space-x-3 pt-4">
              <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(checked) => setTermsAccepted(!!checked)} className="mt-1"/>
              <Label htmlFor="terms" className="text-sm font-normal">
                  I accept the <a href="#" className="underline text-primary">Delivery Partner Terms & Conditions</a>.
              </Label>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bike className="mr-2 h-4 w-4" />}
            Submit Application
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function StatusCard({ status, message }: { status: 'pending' | 'rejected', message: string }) {
  const icon = status === 'pending'
    ? <Hourglass className="h-12 w-12 text-yellow-500 mb-4" />
    : <Info className="h-12 w-12 text-red-500 mb-4" />;
    
  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader>
        <CardTitle>Application Status</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center text-center p-8 sm:p-12">
        {icon}
        <p className="text-lg font-medium">{message}</p>
      </CardContent>
    </Card>
  )
}

function ApprovedDashboard() {
  return (
     <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle>Welcome, Delivery Partner!</CardTitle>
          <CardDescription>You are approved and ready to go.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <p className="text-sm text-muted-foreground">
            Your dashboard is ready. Look for new delivery tasks here.
          </p>
          <Button className="w-full">
            <Bike className="mr-2 h-4 w-4"/>
            Check for Deliveries
          </Button>
        </CardContent>
      </Card>
  )
}


export default function DeliveryPartnerDashboardPage() {
  const { user, userType, loading, logout } = useAuth();
  const router = useRouter();
  const [partnerData, setPartnerData] = useState<DeliveryPartnerData | null | undefined>(undefined);

  const fetchPartnerStatus = async (uid: string) => {
    const data = await getDeliveryPartnerData(uid);
    setPartnerData(data);
  };

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/delivery-partner/login');
      } else if (userType && userType !== 'delivery-partner') {
        router.push(`/${userType}/dashboard`);
      } else if (user) {
        fetchPartnerStatus(user.uid);
      }
    }
  }, [user, userType, loading, router]);
  
  const renderContent = () => {
     if (partnerData === undefined || loading) {
       return (
        <div className="flex h-48 w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
       );
    }
    if (partnerData === null) {
      return <OnboardingForm user={user} onSave={() => fetchPartnerStatus(user!.uid)} />;
    }
     switch (partnerData.approvalStatus) {
      case 'approved':
        return <ApprovedDashboard />;
      case 'pending':
        return <StatusCard status="pending" message="Your application is under review. We'll notify you soon." />;
      case 'rejected':
        return <StatusCard status="rejected" message="Your application has been rejected. Please contact support." />;
      default:
        return <OnboardingForm user={user} onSave={() => fetchPartnerStatus(user!.uid)} />;
    }
  }


  if (loading || !user || userType !== 'delivery-partner') {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 dark:bg-zinc-900 p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl flex flex-col items-center">
        <Card className="w-full shadow-lg mb-8 bg-card">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
               <CardTitle>Partner Portal</CardTitle>
               <CardDescription>Logged in as: {user.email}</CardDescription>
            </div>
            <Button onClick={() => logout('/delivery-partner/login')} variant="outline" className="w-full sm:w-auto">
              Logout
            </Button>
          </CardHeader>
        </Card>

        {renderContent()}
      </div>
    </div>
  );
}
