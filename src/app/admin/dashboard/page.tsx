
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Loader2, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSellers, updateSellerStatus, type SellerData } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [sellers, setSellers] = useState<SellerData[]>([]);
  const [isLoadingSellers, setIsLoadingSellers] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/admin/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchSellers();
    }
  }, [user]);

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

  const handleUpdateStatus = async (uid: string, status: 'approved' | 'rejected') => {
    try {
      await updateSellerStatus(uid, status);
      toast({ title: 'Success', description: `Seller has been ${status}.` });
      fetchSellers(); // Refresh the list
    } catch (error) {
      console.error('Error updating status:', error);
      toast({ title: 'Error', description: 'Failed to update seller status.', variant: 'destructive' });
    }
  };
  
  const getStatusVariant = (status: 'pending' | 'approved' | 'rejected') => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  }

  const DocumentLink = ({ url }: { url?: string }) => {
    if (!url) return <span className="text-muted-foreground">N/A</span>;
    return (
      <Link href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
        <span className="flex items-center gap-1">
            View
            <ExternalLink className="h-3 w-3" />
        </span>
      </Link>
    );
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
      <div className="w-full max-w-7xl">
        <Card className="w-full shadow-lg mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Admin Dashboard</CardTitle>
              <CardDescription>Welcome, Admin! Your email is {user.email}</CardDescription>
            </div>
            <Button onClick={() => logout('/admin/login')} variant="outline">
              Logout
            </Button>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Seller Applications</CardTitle>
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
                      <TableHead className="w-[150px]">Shop Name</TableHead>
                      <TableHead>Owner Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>PAN</TableHead>
                      <TableHead>Bank Acc Name</TableHead>
                      <TableHead>Photo ID</TableHead>
                      <TableHead>Shop License</TableHead>
                      <TableHead>Selfie</TableHead>
                      <TableHead>Cheque</TableHead>
                      <TableHead>Submitted At</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right w-[180px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sellers.map((seller) => (
                      <TableRow key={seller.uid}>
                        <TableCell className="font-medium">{seller.shopName}</TableCell>
                        <TableCell>{seller.ownerName}</TableCell>
                        <TableCell>{seller.email}</TableCell>
                        <TableCell>{seller.phoneNumber}</TableCell>
                        <TableCell>{seller.panNumber || 'N/A'}</TableCell>
                        <TableCell>{seller.accountHolderName || 'N/A'}</TableCell>
                        <TableCell><DocumentLink url={seller.photoId} /></TableCell>
                        <TableCell><DocumentLink url={seller.shopLicense} /></TableCell>
                        <TableCell><DocumentLink url={seller.selfie} /></TableCell>
                        <TableCell><DocumentLink url={seller.cancelledCheque} /></TableCell>
                        <TableCell>{seller.submittedAt ? new Date(seller.submittedAt.seconds * 1000).toLocaleString() : 'N/A'}</TableCell>
                        <TableCell className="text-center">
                           <Badge variant={getStatusVariant(seller.approvalStatus)} className="capitalize">
                            {seller.approvalStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {seller.approvalStatus === 'pending' && (
                            <div className="flex gap-2 justify-end">
                              <Button size="sm" onClick={() => handleUpdateStatus(seller.uid, 'approved')}>Approve</Button>
                              <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(seller.uid, 'rejected')}>Reject</Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
