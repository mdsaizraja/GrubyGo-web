
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getDeliveryPartnerData, type DeliveryPartnerData } from '@/lib/firestore';
import { Loader2, ArrowLeft, ExternalLink } from 'lucide-react';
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

export default function DeliveryPartnerDetailPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const uid = params.uid as string;

    const [partner, setPartner] = useState<DeliveryPartnerData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/admin/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (uid) {
            const fetchPartner = async () => {
                setLoading(true);
                const partnerData = await getDeliveryPartnerData(uid);
                setPartner(partnerData);
                setLoading(false);
            };
            fetchPartner();
        }
    }, [uid]);

    if (authLoading || loading || !user) {
        return (
            <div className="flex h-screen w-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    if (!partner) {
        return (
             <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Error</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Delivery Partner not found.</p>
                        <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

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
                        <CardTitle>{partner.name}</CardTitle>
                        <CardDescription>Application Details</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <DetailItem label="Full Name" value={partner.name} />
                        <DetailItem label="Age" value={partner.age} />
                        <DetailItem label="Contact Email" value={partner.email} />
                        <DetailItem label="Contact Phone" value={partner.phoneNumber} />
                        <DetailItem label="Address" value={partner.address} />
                        <DetailItem label="Application Date" value={partner.submittedAt ? new Date(partner.submittedAt.seconds * 1000).toLocaleString() : 'N/A'} />
                        <DetailItem label="Status" value={partner.approvalStatus} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Compliance Documents</CardTitle>
                    </CardHeader>
                     <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <DocumentLink label="Aadhaar Card" url={partner.aadhaarCardUrl} />
                        <DocumentLink label="Driving License" url={partner.drivingLicenseUrl} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

