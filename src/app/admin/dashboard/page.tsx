
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSellers, updateSellerStatus, type SellerData } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';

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

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-6xl">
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
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shop Name</TableHead>
                    <TableHead>Owner Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Submitted At</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sellers.map((seller) => (
                    <TableRow key={seller.uid}>
                      <TableCell>{seller.shopName}</TableCell>
                      <TableCell>{seller.ownerName}</TableCell>
                      <TableCell>{seller.email}</TableCell>
                      <TableCell>{seller.phoneNumber}</TableCell>
                      <TableCell>{seller.category}</TableCell>
                      <TableCell>{seller.submittedAt ? new Date(seller.submittedAt.seconds * 1000).toLocaleString() : 'N/A'}</TableCell>
                      <TableCell>{seller.approvalStatus}</TableCell>
                      <TableCell className="text-right space-x-2">
                        {seller.approvalStatus === 'pending' && (
                          <>
                            <Button size="sm" onClick={() => handleUpdateStatus(seller.uid, 'approved')}>Approve</Button>
                            <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(seller.uid, 'rejected')}>Reject</Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
