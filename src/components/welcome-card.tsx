import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Rocket } from 'lucide-react';
import Logo from './logo';

export default function WelcomeCard() {
  return (
    <Card className="w-full max-w-lg shadow-2xl">
      <CardHeader>
        <div className="flex items-center gap-3 mb-4">
          <Rocket className="h-8 w-8 text-primary" />
          <CardTitle className="text-3xl font-headline">Welcome to GrubyGo</CardTitle>
        </div>
        <CardDescription>
          Your app is ready. Let's start building!
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="mb-4">
          Tell me what you'd like to build next. For example, we could set up a landing page, create a user dashboard, or integrate with an AI feature.
        </p>
        <div className="flex justify-center">
            <Logo />
        </div>
      </CardContent>
    </Card>
  );
}
