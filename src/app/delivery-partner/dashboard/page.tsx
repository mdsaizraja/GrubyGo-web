

'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, User, Phone, Bike, Hourglass, Info, Check, X, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { saveDeliveryPartnerData, getDeliveryPartnerData, uploadFile, type DeliveryPartnerData, Order, updateDeliveryPartnerAvailability, getOrdersByDeliveryPartner, assignDeliveryPartnerToOrder } from '@/lib/firestore';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { doc, onSnapshot, query, collection, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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


function OnboardingForm({ user, onSave }: { user: any, onSave: () => void }) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [dlFile, setDlFile] = useState<File | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const validateForm = () => {
    const requiredFields: { [key: string]: any } = {
      'Full Name': name,
      'Age': age,
      'Phone Number': phoneNumber,
      'Address': formAddress,
      'Pincode': pincode,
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
     if (!/^\d{6}$/.test(pincode)) {
        toast({ title: 'Invalid Pincode', description: 'Please enter a valid 6-digit pincode.', variant: 'destructive'});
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
        
        const dataToSave: Omit<DeliveryPartnerData, 'uid' | 'approvalStatus' | 'submittedAt' | 'availability'> = {
            name,
            age: Number(age),
            phoneNumber: `+91${phoneNumber}`,
            email: user.email!,
            address: formAddress,
            pincode,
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
            <div className="space-y-2">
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
             <div className="space-y-2">
                <Label htmlFor="pincode">Serviceable Pincode</Label>
                <Input id="pincode" value={pincode} onChange={e => setPincode(e.target.value.replace(/\D/g, ''))} maxLength={6} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">Full Address</Label>
                <Textarea id="address" value={formAddress} onChange={e => setFormAddress(e.target.value)} required />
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

function ApprovedDashboard({ partnerData, onAvailabilityChange }: { partnerData: DeliveryPartnerData, onAvailabilityChange: (newAvailability: 'online' | 'offline') => void }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [assignedOrders, setAssignedOrders] = useState<Order[]>([]);
  const [notificationOrder, setNotificationOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const displayedNotifications = useRef(new Set<string>());

  useEffect(() => {
    if (!user) return;

    // Listener for orders already assigned to this partner
    console.log(`[LOG] Setting up listener for assigned orders for partner: ${user.uid}`);
    const assignedOrdersQuery = query(collection(db, 'orders'), where("deliveryPartnerId", "==", user.uid));
    const assignedUnsub = onSnapshot(assignedOrdersQuery, (snapshot) => {
        const myOrders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
        console.log(`[LOG] Assigned orders listener got ${myOrders.length} orders.`);
        setAssignedOrders(myOrders);
        setIsLoading(false); // Initial load is done
    }, (error) => {
        console.error("[ERROR] Error listening to assigned orders:", error);
        toast({ title: "Error", description: "Could not fetch your assigned deliveries.", variant: "destructive" });
        setIsLoading(false);
    });

    return () => {
        console.log("[LOG] Cleaning up assigned orders listener.");
        assignedUnsub();
    };
  }, [user, toast]);
  
  useEffect(() => {
    if (!user || partnerData.availability === 'offline') {
        console.log(`[LOG] Partner is offline or no user. Not listening for available orders.`);
        return () => {};
    }

    // Listener for NEW available orders in the partner's pincode
    console.log(`[LOG] Setting up listener for AVAILABLE orders in pincode: ${partnerData.pincode}`);
    const availableOrdersQuery = query(
      collection(db, 'orders'),
      where('pincode', '==', partnerData.pincode),
      where('status', '==', 'Awaiting Delivery Partner')
    );
    
    const availableUnsub = onSnapshot(availableOrdersQuery, (snapshot) => {
        console.log(`[LOG] Available orders listener received ${snapshot.docs.length} potential orders.`);
        const availableOrders: Order[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
        console.log('[LOG] All available orders in pincode:', availableOrders.map(o => ({id: o.orderId, status: o.status})));

        const newOrder = availableOrders.find(order => 
            !displayedNotifications.current.has(order.id) && !order.deliveryPartnerId
        );

        if (newOrder) {
            console.log(`[LOG] Found a new order for notification: ${newOrder.orderId}`);
            if (!notificationOrder) { // Prevents replacing an existing notification
                 console.log(`[LOG] Displaying notification for order: ${newOrder.orderId}`);
                 setNotificationOrder(newOrder);
                 displayedNotifications.current.add(newOrder.id);
            } else {
                 console.log(`[LOG] Notification already open, skipping new order ${newOrder.orderId}`);
            }
        } else {
            console.log("[LOG] No new orders to notify.");
        }
    }, (error) => {
        console.error("[ERROR] Error listening to available orders:", error);
        toast({ title: "Error", description: "Could not listen for new delivery requests.", variant: "destructive" });
    });

    return () => {
        console.log("[LOG] Cleaning up available orders listener.");
        availableUnsub();
    };

  }, [user, partnerData.pincode, partnerData.availability, toast, notificationOrder]);


  const handleAvailabilityToggle = async (isOnline: boolean) => {
      if (!user) return;
      const newStatus = isOnline ? 'online' : 'offline';
      await updateDeliveryPartnerAvailability(user.uid, newStatus);
      onAvailabilityChange(newStatus);
  };
  
  const handleOrderAction = () => {
    setNotificationOrder(null);
  };

  return (
     <Card className="w-full max-w-6xl shadow-lg">
        <NewOrderDialog
            order={notificationOrder}
            isOpen={!!notificationOrder}
            onClose={() => setNotificationOrder(null)}
            onAccept={async (orderId) => {
                if (!user) return;
                try {
                    await assignDeliveryPartnerToOrder(orderId, user.uid);
                    toast({ title: "Order Accepted", description: "You have been assigned to this delivery." });
                    handleOrderAction();
                } catch (err: any) {
                    toast({ title: "Error", description: err.message || "Could not accept the order.", variant: "destructive" });
                    setNotificationOrder(null);
                }
            }}
            onReject={async () => {
                toast({ title: "Order Rejected", description: "You have rejected this delivery." });
                handleOrderAction();
            }}
            onTimeout={() => {
                toast({ title: "Order Expired", description: `Request for order ${notificationOrder?.orderId} has expired.` });
                handleOrderAction();
            }}
            type="delivery-partner"
        />

        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Your Deliveries</CardTitle>
            <CardDescription>Manage your assigned deliveries.</CardDescription>
          </div>
           <div className="flex items-center space-x-2">
              <Switch 
                id="availability-toggle" 
                checked={partnerData.availability === 'online'}
                onCheckedChange={handleAvailabilityToggle}
              />
              <Label htmlFor="availability-toggle" className="text-base font-medium">
                {partnerData.availability === 'online' ? "You are Online" : "You are Offline"}
              </Label>
            </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="flex justify-center items-center h-40">
                <Loader2 className="h-8 w-8 animate-spin" />
             </div>
          ) : assignedOrders.length === 0 ? (
             <div className="text-center py-12">
                <Bike className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No deliveries assigned</h3>
                 {partnerData.availability === 'online' ? (
                     <p className="text-muted-foreground mt-2 text-sm">You're online and ready. New delivery requests will appear here as a pop-up.</p>
                 ) : (
                     <p className="text-muted-foreground mt-2 text-sm">Go online to receive new delivery requests.</p>
                 )}
            </div>
          ) : (
             <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order Details</TableHead>
                            <TableHead>Pickup</TableHead>
                            <TableHead>Drop-off</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {assignedOrders.map(order => (
                            <TableRow key={order.id}>
                                <TableCell>
                                  <p className="font-bold">{order.orderId}</p>
                                  <p className="text-sm text-muted-foreground">{order.customerName}</p>
                                  <p className="text-sm text-muted-foreground">{order.customerPhone}</p>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-start gap-2">
                                    <MapPin className="h-4 w-4 text-muted-foreground mt-1 shrink-0"/>
                                    <span>{order.pickupAddress}</span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-start gap-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground mt-1 shrink-0"/>
                                        <span>{order.shippingAddress}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link href={`/delivery-partner/orders/${order.id}`}>
                                        <Button size="sm">
                                            <span className="hidden sm:inline">View Details</span>
                                        </Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
          )}
        </CardContent>
      </Card>
  )
}


export default function DeliveryPartnerDashboardPage() {
  const { user, userType, loading, logout } = useAuth();
  const router = useRouter();
  const [partnerData, setPartnerData] = useState<DeliveryPartnerData | null | undefined>(undefined);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/delivery-partner/login');
      } else if (userType && userType !== 'delivery-partner') {
        router.push(`/${userType}/dashboard`);
      } else if (user) {
         const unsub = onSnapshot(doc(db, "delivery-partners", user.uid), (doc) => {
              if (doc.exists()) {
                  setPartnerData({ uid: doc.id, ...doc.data() } as DeliveryPartnerData);
              } else {
                  setPartnerData(null);
              }
          });
          return () => unsub();
      }
    }
  }, [user, userType, loading, router]);
  
  const handleAvailabilityChange = (newAvailability: 'online' | 'offline') => {
      if (partnerData) {
          setPartnerData({...partnerData, availability: newAvailability });
      }
  }

  const renderContent = () => {
     if (partnerData === undefined || loading) {
       return (
        <div className="flex h-48 w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
       );
    }
    if (partnerData === null) {
      return <OnboardingForm user={user} onSave={() => { /* Realtime listener will handle update */ }} />;
    }
     switch (partnerData.approvalStatus) {
      case 'approved':
        return <ApprovedDashboard partnerData={partnerData} onAvailabilityChange={handleAvailabilityChange} />;
      case 'pending':
        return <StatusCard status="pending" message="Your application is under review. We'll notify you soon." />;
      case 'rejected':
        return <StatusCard status="rejected" message="Your application has been rejected. Please contact support." />;
      default:
        return <OnboardingForm user={user} onSave={() => { /* Realtime listener will handle update */ }} />;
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
      <div className="w-full max-w-6xl flex flex-col items-center">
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
