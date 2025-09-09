

'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { getProductsBySeller, deleteProduct, type Product } from '@/lib/firestore';
import { Loader2, ArrowLeft, Search, PackagePlus, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


export default function AllProductsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const { toast } = useToast();

    useEffect(() => {
        if (!authLoading && user) {
            setLoading(true);
            getProductsBySeller(user.uid)
                .then(setProducts)
                .catch(err => console.error("Failed to fetch products:", err))
                .finally(() => setLoading(false));
        } else if (!authLoading && !user) {
            router.push('/seller/login');
        }
    }, [user, authLoading, router]);

    const handleDelete = async (productId: string) => {
        try {
            await deleteProduct(productId);
            setProducts(prevProducts => prevProducts.filter(p => p.id !== productId));
            toast({ title: "Success", description: "Product deleted successfully." });
        } catch (error) {
            console.error("Failed to delete product", error);
            toast({ title: "Error", description: "Failed to delete product.", variant: "destructive" });
        }
    }

    const filteredProducts = useMemo(() => {
        if (!searchTerm) return products;
        return products.filter(product =>
            product.productName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [products, searchTerm]);


    if (authLoading || loading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
            <div className="w-full max-w-7xl mx-auto space-y-6">
                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                     <Link href="/seller/dashboard">
                        <Button variant="outline">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Dashboard
                        </Button>
                    </Link>
                    <Link href="/seller/products/new">
                        <Button>
                            <PackagePlus className="mr-2 h-4 w-4" />
                            Add New Product
                        </Button>
                    </Link>
                 </div>

                 <Card>
                    <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div>
                            <CardTitle>All Products</CardTitle>
                            <CardDescription>View and manage all products for your shop.</CardDescription>
                        </div>
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                placeholder="Search by Product Name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10"
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                       <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px]">Image</TableHead>
                                        <TableHead>Product Name</TableHead>
                                        <TableHead className="hidden md:table-cell">Price</TableHead>
                                        <TableHead className="hidden sm:table-cell text-center">Stock</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredProducts.length > 0 ? (
                                        filteredProducts.map((product) => (
                                            <TableRow key={product.id}>
                                                <TableCell>
                                                    <Image 
                                                        src={product.productImage} 
                                                        alt={product.productName} 
                                                        width={64} 
                                                        height={64}
                                                        className="rounded-md object-cover aspect-square"
                                                    />
                                                </TableCell>
                                                <TableCell className="font-medium">{product.productName}</TableCell>
                                                <TableCell className="hidden md:table-cell">₹{product.price.toFixed(2)}</TableCell>
                                                <TableCell className="hidden sm:table-cell text-center">{product.stockQuantity ?? 'N/A'}</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={`/seller/products/edit/${product.id}`}>
                                                            <Button variant="outline" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <AlertDialog>
                                                          <AlertDialogTrigger asChild>
                                                             <Button variant="destructive" size="icon">
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                          </AlertDialogTrigger>
                                                          <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                              <AlertDialogDescription>
                                                                This action cannot be undone. This will permanently delete this product.
                                                              </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                              <AlertDialogAction onClick={() => handleDelete(product.id!)}>Continue</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                          </AlertDialogContent>
                                                        </AlertDialog>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-24 text-center">
                                                {loading ? 'Loading products...' : 'No products found.'}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                       </div>
                    </CardContent>
                 </Card>
            </div>
        </div>
    );
}
