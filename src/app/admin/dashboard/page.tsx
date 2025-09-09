
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Loader2, ExternalLink, PlusCircle, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSellers, updateSellerStatus, type SellerData, getDeliveryPartners, updateDeliveryPartnerStatus, type DeliveryPartnerData, getServiceableLocations, addServiceableLocation, deleteServiceableLocation, type ServiceableLocation } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export default function AdminDashboardPage() {
  const { user, userType, loading, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [sellers, setSellers] = useState<SellerData[]>([]);
  const [isLoadingSellers, setIsLoadingSellers] = useState(true);
  
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartnerData[]>([]);
  const [isLoadingDeliveryPartners, setIsLoadingDeliveryPartners] = useState(true);
  
  const [locations, setLocations] = useState<ServiceableLocation[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const [newPincode, setNewPincode] = useState('');
  const [isAddingPincode, setIsAddingPincode] = useState(false);


  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/admin/login');
      } else if (userType && userType !== 'admin') {
         router.push('/login');
      }
    }
  }, [user, userType, loading, router]);

  useEffect(() => {
    if (user && userType === 'admin') {
      fetchSellers();
      fetchDeliveryPartners();
      fetchLocations();
    }
  }, [user, userType]);

  const fetchSellers = async () => {
    setIsLoadingSellers(true);
    try {
      const sellerData = await getSellers();
      setSellers(sellerData);
    } catch (error) {
      console.error('Error fetching sellers:', error);
      toast({ title: 'Error', description: 'Failed to fetch sellers.', variant: 'destructive' });
    } finally {
      setIsLoadingSellers(false);
    }
  };
  
  const fetchDeliveryPartners = async () => {
    setIsLoadingDeliveryPartners(true);
    try {
      const partnerData = await getDeliveryPartners();
      setDeliveryPartners(partnerData);
    } catch (error) {
      console.error('Error fetching delivery partners:', error);
      toast({ title: 'Error', description: 'Failed to fetch delivery partners.', variant: 'destructive' });
    } finally {
      setIsLoadingDeliveryPartners(false);
    }
  };

  const fetchLocations = async () => {
    setIsLoadingLocations(true);
    try {
        const locationData = await getServiceableLocations();
        setLocations(locationData);
    } catch (error) {
        console.error('Error fetching locations:', error);
        toast({ title: 'Error', description: 'Failed to fetch serviceable locations.', variant: 'destructive' });
    } finally {
        setIsLoadingLocations(false);
    }
  };


  const handleUpdateSellerStatus = async (uid: string, status: 'approved' | 'rejected') => {
    try {
      await updateSellerStatus(uid, status);
      toast({ title: 'Success', description: `Seller has been ${status}.` });
      fetchSellers();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({ title: 'Error', description: 'Failed to update seller status.', variant: 'destructive' });
    }
  };

  const handleUpdatePartnerStatus = async (uid: string, status: 'approved' | 'rejected') => {
    try {
      await updateDeliveryPartnerStatus(uid, status);
      toast({ title: 'Success', description: `Delivery Partner has been ${status}.` });
      fetchDeliveryPartners();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({ title: 'Error', description: 'Failed to update partner status.', variant: 'destructive' });
    }
  };
  
  const handleAddPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPincode || newPincode.length !== 6 || !/^\d+$/.test(newPincode)) {
        toast({ title: 'Invalid Pincode', description: 'Please enter a valid 6-digit pincode.', variant: 'destructive'});
        return;
    }
    setIsAddingPincode(true);
    try {
        await addServiceableLocation(newPincode);
        toast({ title: 'Success', description: `Pincode ${newPincode} added.` });
        setNewPincode('');
        fetchLocations();
    } catch (error: any) {
        console.error('Error adding pincode:', error);
        toast({ title: 'Error', description: error.message || 'Failed to add pincode.', variant: 'destructive' });
    } finally {
        setIsAddingPincode(false);
    }
  };
  
  const handleDeletePincode = async (id: string) => {
    try {
        await deleteServiceableLocation(id);
        toast({ title: 'Success', description: `Location removed.` });
        fetchLocations();
    } catch(error) {
        console.error('Error deleting pincode:', error);
        toast({ title: 'Error', description: 'Failed to remove location.', variant: 'destructive' });
    }
  }
  
  const getStatusVariant = (status: 'pending' | 'approved' | 'rejected'): 'secondary' | 'default' | 'destructive' => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  }
  
  const getVerificationStatus = (seller: SellerData): {text: string, variant: "default" | "secondary" | "destructive"} => {
      const requiredDocs = [seller.photoId, seller.shopLicense, seller.cancelledCheque];
      const isComplete = requiredDocs.every(doc => !!doc);
      if (isComplete) {
          return {text: "Complete", variant: "default"}
      }
      return {text: "Incomplete", variant: "destructive"}
  }


  if (loading || !user || userType !== 'admin') {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-7xl">
        <Card className="w-full shadow-lg mb-6">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Admin Dashboard</CardTitle>
              <CardDescription>Welcome, Admin! Your email is {user.email}</CardDescription>
            </div>
            <Button onClick={() => logout('/admin/login')} variant="outline" className="w-full sm:w-auto">
              Logout
            </Button>
          </CardHeader>
        </Card>

        <Accordion type="single" collapsible defaultValue="sellers" className="w-full">
            <AccordionItem value="sellers">
                <AccordionTrigger>
                   <h2 className="text-lg font-medium">Seller Applications</h2>
                </AccordionTrigger>
                <AccordionContent>
                    <Card>
                        <CardHeader>
                            <CardTitle>All Seller Applications</CardTitle>
                            <CardDescription>Review and approve or reject new seller applications.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {isLoadingSellers ? (
                            <div className="flex justify-center items-center h-40">
                                <Loader2 className="h-8 w-8 animate-spin" />
                            </div>
                            ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Shop Name</TableHead>
                                    <TableHead className="hidden md:table-cell">Category</TableHead>
                                    <TableHead className="hidden lg:table-cell">Contact</TableHead>
                                    <TableHead className="hidden lg:table-cell">Applied</TableHead>
                                    <TableHead className="text-center">Docs</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {sellers.map((seller) => {
                                    const verification = getVerificationStatus(seller);
                                    return (
                                    <TableRow key={seller.uid}>
                                        <TableCell className="font-medium">{seller.ownerName}</TableCell>
                                        <TableCell>{seller.shopName}</TableCell>
                                        <TableCell className="hidden md:table-cell capitalize">{seller.category}</TableCell>
                                        <TableCell className="hidden lg:table-cell">{seller.email}</TableCell>
                                        <TableCell className="hidden lg:table-cell">{seller.submittedAt ? new Date(seller.submittedAt.seconds * 1000).toLocaleDateString() : 'N/A'}</TableCell>
                                        <TableCell className="text-center">
                                        <Badge variant={verification.variant} className="capitalize">
                                            {verification.text}
                                        </Badge>
                                        </TableCell>
                                        <TableCell className="text-center">
                                        <Badge variant={getStatusVariant(seller.approvalStatus)} className="capitalize">
                                            {seller.approvalStatus}
                                        </Badge>
                                        </TableCell>
                                        <TableCell>
                                        <div className="flex gap-2 justify-end flex-wrap">
                                            <Link href={`/admin/seller/${seller.uid}`} passHref>
                                                <Button size="sm" variant="outline">
                                                    View <ExternalLink className="ml-2 h-4 w-4" />
                                                </Button>
                                            </Link>
                                            {seller.approvalStatus === 'pending' && (
                                                <>
                                                <Button size="sm" onClick={() => handleUpdateSellerStatus(seller.uid, 'approved')}>Approve</Button>
                                                <Button size="sm" variant="destructive" onClick={() => handleUpdateSellerStatus(seller.uid, 'rejected')}>Reject</Button>
                                                </>
                                            )}
                                        </div>
                                        </TableCell>
                                    </TableRow>
                                    )})}
                                </TableBody>
                                </Table>
                            </div>
                            )}
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="delivery-partners">
                <AccordionTrigger>
                    <h2 className="text-lg font-medium">Delivery Partner Applications</h2>
                </AccordionTrigger>
                <AccordionContent>
                     <Card>
                        <CardHeader>
                            <CardTitle>All Delivery Partner Applications</CardTitle>
                            <CardDescription>Review and approve or reject new delivery partner applications.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {isLoadingDeliveryPartners ? (
                            <div className="flex justify-center items-center h-40">
                                <Loader2 className="h-8 w-8 animate-spin" />
                            </div>
                            ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Partner Name</TableHead>
                                    <TableHead className="hidden sm:table-cell">Age</TableHead>
                                    <TableHead className="hidden lg:table-cell">Contact</TableHead>
                                    <TableHead className="hidden lg:table-cell">Applied</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {deliveryPartners.map((partner) => (
                                    <TableRow key={partner.uid}>
                                        <TableCell className="font-medium">{partner.name}</TableCell>
                                        <TableCell className="hidden sm:table-cell">{partner.age}</TableCell>
                                        <TableCell className="hidden lg:table-cell">{partner.email}</TableCell>
                                        <TableCell className="hidden lg:table-cell">{partner.submittedAt ? new Date(partner.submittedAt.seconds * 1000).toLocaleDateString() : 'N/A'}</TableCell>
                                        <TableCell className="text-center">
                                        <Badge variant={getStatusVariant(partner.approvalStatus)} className="capitalize">
                                            {partner.approvalStatus}
                                        </Badge>
                                        </TableCell>
                                        <TableCell>
                                        <div className="flex gap-2 justify-end flex-wrap">
                                            <Link href={`/admin/delivery-partner/${partner.uid}`} passHref>
                                                <Button size="sm" variant="outline">
                                                    View <ExternalLink className="ml-2 h-4 w-4" />
                                                </Button>
                                            </Link>
                                            {partner.approvalStatus === 'pending' && (
                                            <>
                                                <Button size="sm" onClick={() => handleUpdatePartnerStatus(partner.uid, 'approved')}>Approve</Button>
                                                <Button size="sm" variant="destructive" onClick={() => handleUpdatePartnerStatus(partner.uid, 'rejected')}>Reject</Button>
                                            </>
                                            )}
                                        </div>
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                                </Table>
                            </div>
                            )}
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="locations">
                <AccordionTrigger>
                    <h2 className="text-lg font-medium">Serviceable Areas</h2>
                </AccordionTrigger>
                <AccordionContent>
                    <Card>
                    <CardHeader>
                        <CardTitle>Manage Serviceable Areas</CardTitle>
                        <CardDescription>Add or remove pincodes where your service is available.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddPincode} className="flex items-center gap-2 mb-6">
                            <Input 
                                placeholder="Enter 6-digit pincode" 
                                value={newPincode}
                                onChange={e => setNewPincode(e.target.value)}
                                maxLength={6}
                                className="max-w-xs"
                            />
                            <Button type="submit" disabled={isAddingPincode}>
                                {isAddingPincode ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                                Add Pincode
                            </Button>
                        </form>
                    
                        {isLoadingLocations ? (
                        <div className="flex justify-center items-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                        ) : (
                        <div className="overflow-x-auto">
                            <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Pincode</TableHead>
                                <TableHead className="hidden sm:table-cell">Date Added</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {locations.length > 0 ? locations.map((location) => (
                                <TableRow key={location.id}>
                                    <TableCell className="font-medium">{location.pincode}</TableCell>
                                    <TableCell className="hidden sm:table-cell">{location.createdAt ? new Date(location.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm" variant="destructive" onClick={() => handleDeletePincode(location.id)}>
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">No serviceable locations added yet.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                            </Table>
                        </div>
                        )}
                    </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}

