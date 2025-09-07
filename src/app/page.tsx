import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Rocket } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center gap-3 mb-4">
             <Rocket className="h-8 w-8 text-primary" />
             <CardTitle className="text-3xl font-headline">Welcome to Firebase Studio</CardTitle>
          </div>
          <CardDescription>
            This is a Next.js starter project. You can start editing by modifying{' '}
            <code className="font-mono font-bold">src/app/page.tsx</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            You have a few components and utilities ready to go, courtesy of shadcn/ui and Lucide React for icons.
          </p>
          <Button>Get Started</Button>
        </CardContent>
      </Card>
    </main>
  );
}
