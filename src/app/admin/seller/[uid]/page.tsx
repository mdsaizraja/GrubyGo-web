
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getSellerData, type SellerData } from '@/lib/firestore';
import { Loader2, ArrowLeft, ExternalLink, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

function DetailItem({ label, value }: { label: string, value?: string | number | null }) {
    if (!value) return null;
    return (
        <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-base break-words">{value}</p>
        </div>
    );
}

function DocumentLink({ label, url }: { label: string, url?: string | null }) {
    if (!url) return <DetailItem label={label} value="Not Provided" />;
    return (
        <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <Link href={url} target="_blank" rel="noopener noreferrer" className="text-base text-primary hover:underline flex items-center break-all">
                View Document <ExternalLink className="ml-2 h-4 w-4 shrink-0" />
            </Link>
        </div>
    );
}

export default function SellerDetailPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const uid = params.uid as string;

    const [seller, setSeller] = useState<SellerData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/admin/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (uid) {
            const fetchSeller = async () => {
                setLoading(true);
                const sellerData = await getSellerData(uid);
                setSeller(sellerData);
                setLoading(false);
            };
            fetchSeller();
        }
    }, [uid]);

    if (authLoading || loading || !user) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    if (!seller) {
        return (
             <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Error</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Seller not found.</p>
                        <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const mapUrl = seller.latitude && seller.longitude
    ? `https://www.google.com/maps/search/?api=1&query=${seller.latitude},${seller.longitude}`
    : null;

    return (
        <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
            <div className="w-full max-w-4xl mx-auto space-y-6">
                <div>
                     <Button variant="outline" onClick={() => router.back()}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Button>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle>{seller.shopName}</CardTitle>
                        <CardDescription>Application Details</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <DetailItem label="Owner Name" value={seller.ownerName} />
                        <DetailItem label="Shop Category" value={seller.category} />
                        <DetailItem label="Contact Email" value={seller.email} />
                        <DetailItem label="Contact Phone" value={seller.phoneNumber} />
                        <DetailItem label="Application Date" value={seller.submittedAt ? new Date(seller.submittedAt.seconds * 1000).toLocaleString() : 'N/A'} />
                        <DetailItem label="Status" value={seller.approvalStatus} />
                         <div className="sm:col-span-2 lg:col-span-3">
                            <p className="text-sm font-medium text-muted-foreground">Address</p>
                            <div className="flex items-start justify-between">
                                <p className="text-base break-words flex-grow pr-4">{seller.address}</p>
                                {mapUrl && (
                                    <Link href={mapUrl} target="_blank" rel="noopener noreferrer">
                                        <Button variant="outline" size="sm">
                                            <MapPin className="mr-2 h-4 w-4" />
                                            View Map
                                        </Button>
                                    </Link>
                                )}
                            </div>
                         </div>
                    </CardContent>
                </Card>
                
                { (seller.cuisineType || seller.openingTime || seller.groceryTypes || seller.licenseNumber) &&
                  <Card>
                    <CardHeader>
                        <CardTitle>Category Specific Information</CardTitle>
                    </CardHeader>
                     <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                         <DetailItem label="Cuisine Type" value={seller.cuisineType} />
                         <DetailItem label="Grocery Types" value={seller.groceryTypes} />
                         <DetailItem label="Pharmacy License" value={seller.licenseNumber} />
                         <DetailItem label="Services" value={seller.services} />
                         <DetailItem label="Opening Time" value={seller.openingTime} />
                         <DetailItem label="Closing Time" value={seller.closingTime} />
                         <DetailItem label="Closed Days" value={seller.closedDays} />
                     </CardContent>
                  </Card>
                }

                <Card>
                    <CardHeader>
                        <CardTitle>Compliance Documents</CardTitle>
                    </CardHeader>
                     <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <DetailItem label="PAN Number" value={seller.panNumber} />
                        <DetailItem label="GSTIN" value={seller.gstin} />
                        <DocumentLink label="Photo ID" url={seller.photoId} />
                        <DocumentLink label="Shop License/Registration" url={seller.shopLicense} />
                        <DocumentLink label="Selfie" url={seller.selfie} />
                        <DocumentLink label="Cancelled Cheque" url={seller.cancelledCheque} />
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle>Bank & Payment Details</CardTitle>
                    </CardHeader>
                     <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <DetailItem label="Account Holder Name" value={seller.accountHolderName} />
                        <DetailItem label="Bank Account Number" value={seller.bankAccountNumber} />
                        <DetailItem label="Bank IFSC Code" value={seller.bankIfscCode} />
                        <DetailItem label="Bank Name" value={seller.bankName} />
                        <DetailItem label="UPI ID" value={seller.upiId} />
                     </CardContent>
                </Card>
            </div>
        </div>
    );
}
