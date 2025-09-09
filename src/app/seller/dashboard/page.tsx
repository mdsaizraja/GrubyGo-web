

'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, PackagePlus, Info, Hourglass, Phone, MapPin, DollarSign, ShoppingCart, Package, BellDot, Check, X } from 'lucide-react';
import { saveSellerData, getSellerData, type SellerData, uploadFile, getProductsBySeller, type Product, getOrdersBySeller, type Order, OrderStatus, acceptOrderBySeller, updateOrderStatus } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useLocation } from '@/hooks/use-location';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Timestamp } from 'firebase/firestore';
import NewOrderDialog from '@/components/new-order-dialog';

function FileInput({ id, label, required, onChange, fileName }: { id: string; label: string; required?: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; fileName?: string; }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive">*</span>}</Label>
      <Input id={id} type="file" onChange={onChange} required={required} className="file:text-primary file:font-medium" />
      {fileName && <p className="text-sm text-muted-foreground break-words">Selected: <span className="font-medium text-foreground">{fileName}</span></p>}
    </div>
  );
}

function ShopOnboardingForm({ user, onSave }: { user: any, onSave: () => void }) {
  const { toast } = useToast();
  const { location, address: fetchedAddress, requestLocation, loading: locationLoading, error: locationError } = useLocation();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Step 1: Shop Details
  const [category, setCategory] = useState('');
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [cuisineType, setCuisineType] = useState('');
  const [openingTime, setOpeningTime] = useState('');
  const [closingTime, setClosingTime] = useState('');
  const [closedDays, setClosedDays] = useState('');
  const [groceryTypes, setGroceryTypes] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [services, setServices] = useState('');
  const [electronicsTypes, setElectronicsTypes] = useState('');
  
  // Step 2: Compliance Info
  const [panNumber, setPanNumber] = useState('');
  const [gstin, setGstin] = useState('');
  const [photoIdFile, setPhotoIdFile] = useState<File | null>(null);
  const [shopLicenseFile, setShopLicenseFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [cancelledChequeFile, setCancelledChequeFile] = useState<File | null>(null);
  
  // Step 3: Bank Details
  const [accountHolderName, setAccountHolderName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankIfscCode, setBankIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [upiId, setUpiId] = useState('');

  // Step 4: Consent
  const [termsAccepted, setTermsAccepted] = useState(false);

  useEffect(() => {
    if (fetchedAddress) {
      setAddress(fetchedAddress);
      toast({ title: 'Location Captured', description: 'Address has been populated.' });
    }
  }, [fetchedAddress, toast]);


  const totalSteps = 4;
  
  const validateStep1 = () => {
    let isValid = true;
    const requiredFields: { [key: string]: any } = {
        'Shop Category': category,
        'Shop Name': shopName,
        'Owner Name': ownerName,
        'Phone Number': phoneNumber,
        'Address': address,
        'Opening Time': openingTime,
        'Closing Time': closingTime,
        'Closed Days': closedDays,
    };

    if (category === 'food') {
        requiredFields['Cuisine Type'] = cuisineType;
    } else if (category === 'grocery') {
        requiredFields['Grocery Types'] = groceryTypes;
    } else if (category === 'pharmacy') {
        requiredFields['License Number'] = licenseNumber;
        requiredFields['Services Offered'] = services;
    } else if (category === 'electronics') {
        requiredFields['Electronics Types'] = electronicsTypes;
        requiredFields['Services Offered'] = services;
    }

    for (const [fieldName, value] of Object.entries(requiredFields)) {
        if (!value) {
            toast({ title: 'Missing Information', description: `Please fill out the '${fieldName}' field.`, variant: 'destructive' });
            isValid = false;
            break; 
        }
    }
    
    if (isValid && phoneNumber.length !== 10) {
      toast({title: "Invalid Phone Number", description: "Please enter a 10-digit phone number.", variant: "destructive"});
      isValid = false;
    }
    
    return isValid;
  };

  const validateStep2 = () => {
     const requiredFields: { [key: string]: any } = {
        'Business PAN Number': panNumber,
        'GSTIN': gstin,
        'Photo ID': photoIdFile,
        'Shop License': shopLicenseFile,
        'Selfie': selfieFile,
        'Cancelled Cheque': cancelledChequeFile,
    };
    for (const [fieldName, value] of Object.entries(requiredFields)) {
        if (!value) {
            toast({ title: 'Missing Information', description: `Please upload the '${fieldName}'.`, variant: 'destructive' });
            return false;
        }
    }
    return true;
  };

  const validateStep3 = () => {
    const requiredFields: { [key: string]: any } = {
        'Account Holder Name': accountHolderName,
        'Bank Account Number': bankAccountNumber,
        'Bank IFSC Code': bankIfscCode,
        'Bank Name': bankName,
        'UPI ID': upiId,
    };
     for (const [fieldName, value] of Object.entries(requiredFields)) {
        if (!value) {
            toast({ title: 'Missing Information', description: `Please fill out the '${fieldName}' field.`, variant: 'destructive' });
            return false;
        }
    }
    return true;
  };
  
  const nextStep = () => {
    let isValid = false;
    if (step === 1) isValid = validateStep1();
    else if (step === 2) isValid = validateStep2();
    else if (step === 3) isValid = validateStep3();
    else if (step > 3) {
        setStep(prev => (prev < totalSteps ? prev + 1 : prev));
        return;
    };

    if (isValid) {
      setStep(prev => (prev < totalSteps ? prev + 1 : prev));
    }
  };

  const prevStep = () => setStep(prev => (prev > 1 ? prev - 1 : prev));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!termsAccepted) {
      toast({ title: 'Acceptance Required', description: 'You must accept the terms and conditions.', variant: 'destructive' });
      return;
    }

    if (!validateStep1() || !validateStep2() || !validateStep3()) {
        toast({ title: 'Incomplete Form', description: 'Please go back and fill out all required fields in all steps.', variant: 'destructive' });
        return;
    }
    
    setIsSubmitting(true);
    toast({ title: 'Submitting...', description: 'Uploading documents and saving your application. Please wait.' });

    try {
        const uploadPromises: Promise<{name: string, url: string}>[] = [];

        const addUpload = (file: File | null, name: string) => {
            if (file) {
                const path = `sellers/${user.uid}/${name}-${file.name}`;
                uploadPromises.push(
                    uploadFile(file, path).then(url => ({ name, url }))
                );
            }
        };

        addUpload(photoIdFile, 'photoId');
        addUpload(shopLicenseFile, 'shopLicense');
        addUpload(cancelledChequeFile, 'cancelledCheque');
        addUpload(selfieFile, 'selfie');

        const uploadedFiles = await Promise.all(uploadPromises);

        const urls = uploadedFiles.reduce((acc, curr) => {
            acc[curr.name] = curr.url;
            return acc;
        }, {} as { [key: string]: string });

        const dataToSave: Omit<SellerData, 'uid' | 'approvalStatus' | 'submittedAt'> = {
            shopName,
            ownerName,
            category,
            phoneNumber: `+91${phoneNumber}`,
            address,
            email: user.email!,
            panNumber,
            accountHolderName,
            bankAccountNumber,
            bankIfscCode,
            termsAccepted,
            photoId: urls.photoId,
            shopLicense: urls.shopLicense,
            cancelledCheque: urls.cancelledCheque,
            selfie: urls.selfie,
            bankName,
            upiId,
            gstin,
            openingTime,
            closingTime,
            closedDays,
            latitude: location?.latitude,
            longitude: location?.longitude,
        };

        if (category === 'food') {
            dataToSave.cuisineType = cuisineType;
        } else if (category === 'grocery') {
            dataToSave.groceryTypes = groceryTypes;
        } else if (category === 'pharmacy') {
            dataToSave.licenseNumber = licenseNumber;
            dataToSave.services = services;
        } else if (category === 'electronics') {
            dataToSave.electronicsTypes = electronicsTypes;
            dataToSave.services = services;
        }

        await saveSellerData(user.uid, dataToSave);
        toast({ title: 'Success', description: 'Your application has been submitted and is under review.' });
        onSave();

    } catch (error) {
      console.error('Error saving seller data:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({ title: 'Error', description: `Failed to submit application. ${errorMessage}`, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const ClosedDaysSelect = ({ value, onChange, required }: { value: string, onChange: (value: string) => void, required?: boolean }) => (
    <div className="space-y-2">
      <Label htmlFor="closedDays">Closed Days{required && <span className="text-destructive">*</span>}</Label>
      <Select onValueChange={onChange} value={value} required={required}>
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

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl sm:text-2xl">Seller Onboarding</CardTitle>
        <CardDescription>Complete the following steps to register your business.</CardDescription>
        <div className="pt-2">
          <Progress value={(step / totalSteps) * 100} className="w-full" />
          <p className="text-sm text-muted-foreground mt-2">Step {step} of {totalSteps}</p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="sm:col-span-2">
                 <h3 className="text-lg font-semibold border-b pb-2 mb-4">Step 1: Shop Details</h3>
              </div>
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="category">Shop Category <span className="text-destructive">*</span></Label>
                <Select onValueChange={setCategory} value={category} required>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="food">Restaurant / Food Outlet</SelectItem>
                    <SelectItem value="grocery">Grocery Store</SelectItem>
                    <SelectItem value="pharmacy">Pharmacy</SelectItem>
                    <SelectItem value="electronics">Electronics Store</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {category && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="shopName">Shop Name <span className="text-destructive">*</span></Label>
                    <Input id="shopName" value={shopName} onChange={(e) => setShopName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ownerName">Owner Name <span className="text-destructive">*</span></Label>
                    <Input id="ownerName" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Contact Phone Number <span className="text-destructive">*</span></Label>
                     <div className="relative flex items-center">
                        <Phone className="absolute left-3 h-4 w-4 text-muted-foreground" />
                        <span className="pl-10 pr-2 text-sm text-muted-foreground border-r">+91</span>
                        <Input 
                            id="phoneNumber" 
                            type="tel" 
                            value={phoneNumber} 
                            onChange={(e) => {
                                const numericValue = e.target.value.replace(/\D/g, '');
                                if (numericValue.length <= 10) {
                                    setPhoneNumber(numericValue);
                                }
                            }} 
                            required 
                            className="pl-4 w-full border-l-0 rounded-l-none"
                            maxLength={10}
                        />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Contact Email</Label>
                    <Input id="email" type="email" value={user.email ?? ''} disabled />
                  </div>
                  
                  <div className="sm:col-span-2 space-y-2">
                    <Label htmlFor="address">Shop Address <span className="text-destructive">*</span></Label>
                    <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} required />
                     {location && <p className="text-xs text-green-600 mt-1">Location captured successfully!</p>}
                     {locationError && <p className="text-xs text-destructive mt-1">{locationError}</p>}
                  </div>

                  <div className="sm:col-span-2 space-y-2">
                     <Button type="button" onClick={requestLocation} disabled={locationLoading} className="w-full sm:w-auto">
                        {locationLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MapPin className="mr-2 h-4 w-4" />}
                        Fetch Current Location & Address
                     </Button>
                  </div>
                   <div className="space-y-2">
                        <Label htmlFor="openingTime">Opening Time <span className="text-destructive">*</span></Label>
                        <Input id="openingTime" type="time" value={openingTime} onChange={(e) => setOpeningTime(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="closingTime">Closing Time <span className="text-destructive">*</span></Label>
                        <Input id="closingTime" type="time" value={closingTime} onChange={(e) => setClosingTime(e.target.value)} required />
                    </div>
                    <ClosedDaysSelect value={closedDays} onChange={setClosedDays} required/>

                   {category === 'food' && (
                      <div className="space-y-2">
                        <Label htmlFor="cuisineType">Cuisine Type (e.g., Italian, Indian) <span className="text-destructive">*</span></Label>
                        <Input id="cuisineType" value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} required />
                      </div>
                    )}
                    {category === 'grocery' && (
                      <div className="space-y-2">
                        <Label htmlFor="groceryTypes">Grocery Types (e.g., Organic, Fresh Produce) <span className="text-destructive">*</span></Label>
                        <Input id="groceryTypes" value={groceryTypes} onChange={(e) => setGroceryTypes(e.target.value)} required />
                      </div>
                    )}
                    {category === 'pharmacy' && (
                       <>
                        <div className="space-y-2">
                          <Label htmlFor="licenseNumber">Pharmacy License Number <span className="text-destructive">*</span></Label>
                          <Input id="licenseNumber" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} required />
                        </div>
                        <div className="sm:col-span-2 space-y-2">
                          <Label htmlFor="services">Services Offered (e.g., Prescription, OTC) <span className="text-destructive">*</span></Label>
                          <Textarea id="services" value={services} onChange={(e) => setServices(e.target.value)} required/>
                        </div>
                      </>
                    )}
                    {category === 'electronics' && (
                       <>
                        <div className="space-y-2">
                          <Label htmlFor="electronicsTypes">Electronics Types (e.g., Mobiles, Laptops) <span className="text-destructive">*</span></Label>
                          <Input id="electronicsTypes" value={electronicsTypes} onChange={(e) => setElectronicsTypes(e.target.value)} required />
                        </div>
                        <div className="sm:col-span-2 space-y-2">
                          <Label htmlFor="services">Services Offered (e.g., Repairs, Warranty) <span className="text-destructive">*</span></Label>
                          <Textarea id="services" value={services} onChange={(e) => setServices(e.target.value)} required/>
                        </div>
                      </>
                    )}
                </>
              )}
            </div>
          )}

          {step === 2 && (
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="sm:col-span-2">
                    <h3 className="text-lg font-semibold border-b pb-2 mb-4">Step 2: Business Compliance & Verification</h3>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="panNumber">Business PAN Number <span className="text-destructive">*</span></Label>
                    <Input id="panNumber" value={panNumber} onChange={(e) => setPanNumber(e.target.value)} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="gstin">GSTIN <span className="text-destructive">*</span></Label>
                    <Input id="gstin" value={gstin} onChange={(e) => setGstin(e.target.value)} required />
                </div>
                <FileInput id="photoId" label="Photo ID (Aadhaar, Voter ID, PAN)" required onChange={e => setPhotoIdFile(e.target.files?.[0] || null)} fileName={photoIdFile?.name} />
                <FileInput id="shopLicense" label="Shop Registration / License" required onChange={e => setShopLicenseFile(e.target.files?.[0] || null)} fileName={shopLicenseFile?.name}/>
                <FileInput id="selfie" label="Selfie Upload" required onChange={e => setSelfieFile(e.target.files?.[0] || null)} fileName={selfieFile?.name} />
                <FileInput id="cancelledCheque" label="Cancelled Cheque or Passbook" required onChange={e => setCancelledChequeFile(e.target.files?.[0] || null)} fileName={cancelledChequeFile?.name} />
             </div>
          )}

          {step === 3 && (
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="sm:col-span-2">
                    <h3 className="text-lg font-semibold border-b pb-2 mb-4">Step 3: Bank and Payment Details</h3>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="accountHolderName">Account Holder Name <span className="text-destructive">*</span></Label>
                    <Input id="accountHolderName" value={accountHolderName} onChange={(e) => setAccountHolderName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="bankAccountNumber">Bank Account Number <span className="text-destructive">*</span></Label>
                    <Input id="bankAccountNumber" value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} required />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="bankIfscCode">Bank IFSC Code <span className="text-destructive">*</span></Label>
                    <Input id="bankIfscCode" value={bankIfscCode} onChange={(e) => setBankIfscCode(e.target.value)} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="bankName">Bank Name <span className="text-destructive">*</span></Label>
                    <Input id="bankName" value={bankName} onChange={(e) => setBankName(e.target.value)} required />
                </div>
                <div className="sm:col-span-2 space-y-2">
                    <Label htmlFor="upiId">UPI ID <span className="text-destructive">*</span></Label>
                    <Input id="upiId" value={upiId} onChange={(e) => setUpiId(e.target.value)} required />
                </div>
             </div>
          )}

          {step === 4 && (
              <div className="grid grid-cols-1 gap-4 sm:gap-6">
                <div className="col-span-1">
                    <h3 className="text-lg font-semibold border-b pb-2 mb-4">Step 4: Consent and Terms</h3>
                </div>
                <div className="col-span-1 flex items-start space-x-3">
                    <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(checked) => setTermsAccepted(!!checked)} className="mt-1"/>
                    <Label htmlFor="terms" className="text-sm font-normal">
                        I accept the <a href="#" className="underline text-primary">Terms & Conditions</a> and <a href="#" className="underline text-primary">Privacy Policy</a>.
                    </Label>
                </div>
              </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-between mt-8">
            {step > 1 && (
              <Button type="button" variant="outline" onClick={prevStep} className="w-full sm:w-auto mt-2 sm:mt-0">
                Previous
              </Button>
            )}
            <div className={step === 1 ? 'w-full' : ''}></div>
            {step < totalSteps && (
              <Button type="button" onClick={nextStep} className="w-full sm:w-auto">
                Next
              </Button>
            )}
            {step === totalSteps && (
              <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting || !termsAccepted}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save & Submit for Review
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ApprovedSellerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [notificationOrder, setNotificationOrder] = useState<Order | null>(null);
  
  const isInitialLoad = useRef(true);
  const displayedNotifications = useRef(new Set<string>());

  const fetchSellerData = async () => {
      if (!user) return;
      if (isInitialLoad.current) {
        setLoading(true);
      }
      try {
        const [productData, orderData] = await Promise.all([
          getProductsBySeller(user.uid),
          getOrdersBySeller(user.uid)
        ]);

        const sixtySecondsAgo = Timestamp.now().seconds - 60;
        
        const newPendingOrders = orderData.filter(order => 
            order.status === 'Pending Confirmation' &&
            order.orderDate.seconds > sixtySecondsAgo &&
            !displayedNotifications.current.has(order.id)
        );

        if (newPendingOrders.length > 0 && !notificationOrder) {
            const orderToShow = newPendingOrders[0];
            setNotificationOrder(orderToShow);
            displayedNotifications.current.add(orderToShow.id);
        }

        setProducts(productData);
        setOrders(orderData);
      } catch (error) {
          console.error("Failed to fetch seller dashboard data:", error);
      } finally {
         if (isInitialLoad.current) {
            setLoading(false);
            isInitialLoad.current = false;
        }
      }
  }

  useEffect(() => {
    if (user) {
      fetchSellerData(); // Initial fetch
      const interval = setInterval(fetchSellerData, 15000); // Poll every 15 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleOrderAction = (orderId: string, action: 'accepted' | 'rejected' | 'timedOut') => {
    if (action === 'accepted') {
        setOrders(prev => prev.map(o => o.id === orderId ? {...o, status: 'Awaiting Delivery Partner'} : o));
    } else if (action === 'rejected') {
        setOrders(prev => prev.map(o => o.id === orderId ? {...o, status: 'Rejected'} : o));
    } else if (action === 'timedOut') {
        setOrders(prev => prev.filter(o => o.id !== orderId));
    }
    setNotificationOrder(null);
  };


  const totalRevenue = orders.reduce((sum, order) => sum + (order.status === 'Delivered' ? order.totalAmount : 0), 0);
  const newOrdersCount = orders.filter(o => o.status === 'Pending Confirmation' && o.orderDate.seconds > (Timestamp.now().seconds - 60)).length;

  
  const summaryCards = [
    { title: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: <DollarSign /> },
    { title: "Total Orders", value: orders.length, icon: <ShoppingCart />, href: "/seller/orders"},
    { title: "Products Listed", value: products.length, icon: <Package />, href: "/seller/products"},
    { title: "New Orders", value: newOrdersCount, icon: <BellDot className={newOrdersCount > 0 ? "text-destructive animate-pulse" : ""} />, href: "/seller/orders" },
  ];

  const recentOrders = orders.slice(0, 5);
  
  const getStatusBadge = (status: OrderStatus) => {
    switch(status) {
        case "Pending Confirmation": return <Badge variant="destructive">New</Badge>;
        case "Awaiting Delivery Partner": return <Badge className="bg-yellow-500">Awaiting Partner</Badge>;
        case "Processing": return <Badge variant="secondary">Processing</Badge>;
        case "Shipped": return <Badge className="bg-blue-500">Shipped</Badge>;
        case "Delivered": return <Badge variant="default">Delivered</Badge>;
        case "Cancelled": return <Badge variant="destructive">Cancelled</Badge>;
        case "Rejected": return <Badge variant="destructive">Rejected</Badge>;
        default: return <Badge variant="outline">{status}</Badge>;
    }
  }

  if (loading) {
     return (
        <div className="flex h-48 w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
       );
  }

  return (
    <div className="w-full space-y-6">
        <NewOrderDialog 
            order={notificationOrder}
            isOpen={!!notificationOrder}
            onClose={() => setNotificationOrder(null)}
            onAccept={async (orderId) => {
                 try {
                    await acceptOrderBySeller(orderId);
                    toast({ title: "Success", description: `Order accepted. Waiting for delivery partner.` });
                    handleOrderAction(orderId, 'accepted');
                } catch (error) {
                    toast({ title: "Error", description: "Failed to accept order.", variant: "destructive" });
                    setNotificationOrder(null);
                }
            }}
            onReject={async (orderId) => {
                try {
                    await updateOrderStatus(orderId, 'Rejected');
                    toast({ title: "Order Rejected", description: `You have rejected order ${notificationOrder?.orderId}.`});
                    handleOrderAction(orderId, 'rejected');
                } catch(error) {
                     toast({ title: "Error", description: "Failed to reject order.", variant: "destructive" });
                     setNotificationOrder(null);
                }
            }}
            onTimeout={(orderId) => {
                toast({ title: "Order Expired", description: `Order ${notificationOrder?.orderId} was not accepted in time.`});
                handleOrderAction(orderId, 'timedOut');
            }}
            type="seller"
        />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Your Dashboard</h2>
          <p className="text-muted-foreground">
            Here's a summary of your shop's activity.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <Link href="/seller/orders" passHref className="w-full">
            <Button className="w-full">View All Orders</Button>
          </Link>
          <Link href="/seller/products/new" passHref className="w-full">
            <Button variant="outline" className="w-full">
              <PackagePlus className="mr-2 h-4 w-4" />
              Add New Product
            </Button>
          </Link>
        </div>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card, index) => (
          <Card key={index} className="group">
             <Link href={card.href || '#'} className={card.href ? '' : 'pointer-events-none'}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                  <div className="text-muted-foreground">{card.icon}</div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{card.value}</div>
                </CardContent>
             </Link>
          </Card>
        ))}
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>A list of your 5 most recent orders.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.length > 0 ? recentOrders.map((order) => (
                <TableRow key={order.orderId}>
                  <TableCell className="font-medium">{order.orderId}</TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell className="hidden md:table-cell">{new Date(order.orderDate.seconds * 1000).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">₹{order.totalAmount.toFixed(2)}</TableCell>
                  <TableCell className="text-center">{getStatusBadge(order.status)}</TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No recent orders found.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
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
      <CardContent className="flex flex-col items-center justify-center text-center p-8 sm:p-12">
        {icon}
        <p className="text-lg font-medium">{message}</p>
      </CardContent>
    </Card>
  )
}

export default function SellerDashboardPage() {
  const { user, userType, loading, logout } = useAuth();
  const router = useRouter();
  const [sellerData, setSellerData] = useState<SellerData | null | undefined>(undefined);

  const fetchSellerStatus = async (uid: string) => {
    const data = await getSellerData(uid);
    setSellerData(data);
  };

  useEffect(() => {
    if (!loading) {
        if (!user) {
            router.push('/seller/login');
        } else if (userType && userType !== 'seller') {
            router.push(`/${userType}/dashboard`);
        } else if (user) {
            fetchSellerStatus(user.uid);
        }
    }
  }, [user, userType, loading, router]);

  const renderContent = () => {
    if (sellerData === undefined || loading) {
       return (
        <div className="flex h-48 w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
       );
    }
    if (sellerData === null) {
      return <ShopOnboardingForm user={user} onSave={() => fetchSellerStatus(user!.uid)} />;
    }
    switch (sellerData.approvalStatus) {
      case 'approved':
        return <ApprovedSellerDashboard />;
      case 'pending':
        return <StatusCard status="pending" message="Your application is under review. We'll notify you soon." />;
      case 'rejected':
        return <StatusCard status="rejected" message="Your application has been rejected. Please contact support for more information." />;
      default:
        return <ShopOnboardingForm user={user} onSave={() => fetchSellerStatus(user!.uid)} />;
    }
  };

  if (loading || !user || userType !== 'seller') {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 dark:bg-zinc-900 p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-7xl">
        <Card className="w-full shadow-lg mb-8 bg-card">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
               <CardTitle>Welcome, {sellerData?.shopName || 'Seller'}!</CardTitle>
              <CardDescription>Your email is {user.email}</CardDescription>
            </div>
            <Button onClick={() => logout('/seller/login')} variant="outline" className="w-full sm:w-auto">
              Logout
            </Button>
          </CardHeader>
        </Card>

        {renderContent()}
      </div>
    </div>
  );
}
