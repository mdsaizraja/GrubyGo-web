
'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, PackagePlus, Info, Hourglass } from 'lucide-react';
import { saveSellerData, getSellerData, type SellerData } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

function ShopDetailsForm({ user, onSave }: { user: any, onSave: () => void }) {
  const { toast } = useToast();
  const [category, setCategory] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Common fields
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');

  // Category-specific fields
  const [cuisineType, setCuisineType] = useState('');
  const [openingTime, setOpeningTime] = useState('');
  const [closingTime, setClosingTime] = useState('');
  const [closedDays, setClosedDays] = useState('');
  const [groceryTypes, setGroceryTypes] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [services, setServices] = useState('');


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) {
      toast({ title: "Validation Error", description: "Please select a category.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const sellerData: Omit<SellerData, 'uid' | 'approvalStatus' | 'submittedAt'> = {
        shopName,
        ownerName,
        category,
        phoneNumber,
        address,
        email: user.email!,
        cuisineType: category === 'food' ? cuisineType : undefined,
        openingTime: ['food', 'pharmacy', 'grocery'].includes(category) ? openingTime : undefined,
        closingTime: ['food', 'pharmacy', 'grocery'].includes(category) ? closingTime : undefined,
        closedDays: ['food', 'pharmacy', 'grocery'].includes(category) ? closedDays : undefined,
        groceryTypes: category === 'grocery' ? groceryTypes : undefined,
        licenseNumber: category === 'pharmacy' ? licenseNumber : undefined,
        services: category === 'pharmacy' ? services : undefined,
      };
      await saveSellerData(user.uid, sellerData);
      toast({ title: "Success", description: "Shop details saved. Your application is under review." });
      onSave();
    } catch (error) {
      console.error("Error saving seller data:", error);
      toast({ title: "Error", description: "Failed to save shop details.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const ClosedDaysSelect = ({ value, onChange }: { value: string, onChange: (value: string) => void }) => (
    <div className="space-y-2">
      <Label htmlFor="closedDays">Closed Days</Label>
      <Select onValueChange={onChange} value={value}>
        <SelectTrigger id="closedDays">
          <SelectValue placeholder="Select closed day" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Open 7 Days">Open 7 Days</SelectItem>
          <SelectItem value="Sunday">Sunday</SelectItem>
          <SelectItem value="Monday">Monday</SelectItem>
          <SelectItem value="Tuesday">Tuesday</SelectItem>
          <SelectItem value="Wednesday">Wednesday</SelectItem>
          <SelectItem value="Thursday">Thursday</SelectItem>
          <SelectItem value="Friday">Friday</SelectItem>
          <SelectItem value="Saturday">Saturday</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );


  const renderCategorySpecificFields = () => {
    switch (category) {
      case 'food':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="cuisineType">Cuisine Type (e.g., Italian, Indian)</Label>
              <Input id="cuisineType" value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="openingTime">Opening Time</Label>
              <Input id="openingTime" type="time" value={openingTime} onChange={(e) => setOpeningTime(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="closingTime">Closing Time</Label>
              <Input id="closingTime" type="time" value={closingTime} onChange={(e) => setClosingTime(e.target.value)} required />
            </div>
            <ClosedDaysSelect value={closedDays} onChange={setClosedDays} />
          </>
        );
      case 'grocery':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="groceryTypes">Grocery Types (e.g., Organic, Fresh Produce)</Label>
              <Input id="groceryTypes" value={groceryTypes} onChange={(e) => setGroceryTypes(e.target.value)} required />
            </div>
             <div className="space-y-2">
              <Label htmlFor="openingTime">Opening Time</Label>
              <Input id="openingTime" type="time" value={openingTime} onChange={(e) => setOpeningTime(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="closingTime">Closing Time</Label>
              <Input id="closingTime" type="time" value={closingTime} onChange={(e) => setClosingTime(e.target.value)} required />
            </div>
            <ClosedDaysSelect value={closedDays} onChange={setClosedDays} />
          </>
        );
      case 'pharmacy':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="licenseNumber">Pharmacy License Number</Label>
              <Input id="licenseNumber" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} required />
            </div>
             <div className="space-y-2">
              <Label htmlFor="openingTime">Opening Time</Label>
              <Input id="openingTime" type="time" value={openingTime} onChange={(e) => setOpeningTime(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="closingTime">Closing Time</Label>
              <Input id="closingTime" type="time" value={closingTime} onChange={(e) => setClosingTime(e.target.value)} required />
            </div>
            <ClosedDaysSelect value={closedDays} onChange={setClosedDays} />
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="services">Services Offered (e.g., Prescription, OTC)</Label>
              <Textarea id="services" value={services} onChange={(e) => setServices(e.target.value)} />
            </div>
          </>
        );
      default:
        return null;
    }
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle>Shop Details</CardTitle>
        <CardDescription>Please fill in the details about your shop to get started.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="category">Shop Category</Label>
            <Select onValueChange={setCategory} value={category} required>
              <SelectTrigger id="category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="food">Restaurant / Food Outlet</SelectItem>
                <SelectItem value="grocery">Grocery Store</SelectItem>
                <SelectItem value="pharmacy">Pharmacy</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {category && (
            <>
              <div className="space-y-2">
                <Label htmlFor="shopName">Shop Name</Label>
                <Input id="shopName" value={shopName} onChange={(e) => setShopName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ownerName">Owner Name</Label>
                <Input id="ownerName" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Contact Phone Number</Label>
                <Input id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Contact Email</Label>
                <Input id="email" type="email" value={user.email ?? ''} disabled />
              </div>
               <div className="md:col-span-2 space-y-2">
                <Label htmlFor="address">Shop Address</Label>
                <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
              </div>
              
              {renderCategorySpecificFields()}

              <div className="md:col-span-2">
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save & Submit for Review
                </Button>
              </div>
            </>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

function AddProductsView() {
  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle>Manage Your Products</CardTitle>
        <CardDescription>Your application has been approved! You can now add products to your shop.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center text-center p-12">
        <PackagePlus className="h-16 w-16 text-green-500 mb-4" />
        <h3 className="text-lg font-semibold">Start Adding Products</h3>
        <p className="text-muted-foreground mt-2 mb-6">Click the button below to start building your inventory.</p>
        <Button>Add New Product</Button>
      </CardContent>
    </Card>
  )
}

function StatusCard({ status, message }: { status: 'pending' | 'rejected', message: string }) {
  const icon = status === 'pending'
    ? <Hourglass className="h-12 w-12 text-yellow-500 mb-4" />
    : <Info className="h-12 w-12 text-red-500 mb-4" />;
    
  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle>Application Status</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center text-center p-12">
        {icon}
        <p className="text-lg font-medium">{message}</p>
      </CardContent>
    </Card>
  )
}

export default function SellerDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [sellerData, setSellerData] = useState<SellerData | null | undefined>(undefined);

  const fetchSellerStatus = async (uid: string) => {
    const data = await getSellerData(uid);
    setSellerData(data);
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/seller/login');
    }
    if (user) {
      fetchSellerStatus(user.uid);
    }
  }, [user, loading, router]);

  const renderContent = () => {
    if (sellerData === undefined || loading) {
       return (
        <div className="flex h-48 w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
       );
    }
    if (sellerData === null) {
      return <ShopDetailsForm user={user} onSave={() => fetchSellerStatus(user!.uid)} />;
    }
    switch (sellerData.approvalStatus) {
      case 'approved':
        return <AddProductsView />;
      case 'pending':
        return <StatusCard status="pending" message="Your application is under review. We'll notify you soon." />;
      case 'rejected':
        return <StatusCard status="rejected" message="Your application has been rejected. Please contact support for more information." />;
      default:
        return <ShopDetailsForm user={user} onSave={() => fetchSellerStatus(user!.uid)} />;
    }
  };

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <Card className="w-full shadow-lg mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Welcome, Seller!</CardTitle>
              <CardDescription>Your email is {user.email}</CardDescription>
            </div>
            <Button onClick={() => logout('/seller/login')} variant="outline">
              Logout
            </Button>
          </CardHeader>
        </Card>

        {renderContent()}
      </div>
    </div>
  );
}
