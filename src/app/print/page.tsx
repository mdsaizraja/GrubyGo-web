
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { XeroxForm } from '@/components/print/xerox-form';
import { PassportPhotoForm } from '@/components/print/passport-photo-form';
import { FileText, Camera } from 'lucide-react';

export default function PrintPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-headline mb-8">Print Services</h1>
      <Tabs defaultValue="xerox" className="w-full max-w-2xl mx-auto">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="xerox">
            <FileText className="mr-2 h-4 w-4" />
            Xerox
          </TabsTrigger>
          <TabsTrigger value="passport">
            <Camera className="mr-2 h-4 w-4" />
            Passport Photo
          </TabsTrigger>
        </TabsList>
        <TabsContent value="xerox">
          <Card>
            <CardHeader>
              <CardTitle>Document Printing</CardTitle>
              <CardDescription>Upload your document to get it printed. We support PDF, DOCX, and JPG files.</CardDescription>
            </CardHeader>
            <CardContent>
              <XeroxForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="passport">
          <Card>
            <CardHeader>
              <CardTitle>Passport Size Photographs</CardTitle>
              <CardDescription>Upload your photo to get professionally sized passport photos.</CardDescription>
            </CardHeader>
            <CardContent>
              <PassportPhotoForm />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
