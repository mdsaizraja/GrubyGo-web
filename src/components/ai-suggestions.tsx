
'use client';

import { useEffect, useState } from 'react';
import { fetchProductSuggestions } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wand2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

const mockUserData = {
  browsingHistory: 'Pizza, Burgers, Healthy Salads',
  pastPurchases: 'Margherita Pizza, Classic Burger, The Green Bowl salad',
};

export function AiSuggestions() {
  const [suggestions, setSuggestions] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getSuggestions() {
      try {
        setLoading(true);
        const result = await fetchProductSuggestions(mockUserData);
        setSuggestions(result.suggestions);
      } catch (error) {
        console.error(error);
        setSuggestions('Sorry, we couldn\'t load suggestions right now.');
      } finally {
        setLoading(false);
      }
    }
    getSuggestions();
  }, []);

  const suggestionItems = suggestions?.split(/[\n-]/).filter((s) => s.trim() !== '');

  return (
    <Card className="bg-background/70 backdrop-blur-sm shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Wand2 className="text-primary" />
          <span>For You</span>
        </CardTitle>
        <CardDescription>AI-powered picks based on your activity.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : (
          <ul className="list-disc pl-5 space-y-2 text-sm">
            {suggestionItems?.map((item, index) => (
              <li key={index} className="text-muted-foreground">
                {item.trim()}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
