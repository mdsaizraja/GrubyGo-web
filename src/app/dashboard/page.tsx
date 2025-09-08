'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ShoppingCart, UtensilsCrossed, Pill, ConciergeBell } from 'lucide-react';
import Header from '@/components/header';
import CategoryCard from '@/components/category-card';

const categories = [
    {
      title: 'Grocery',
      icon: <ShoppingCart className="h-10 w-10" />,
      href: '/grocery',
    },
    {
      title: 'Food',
      icon: <UtensilsCrossed className="h-10 w-10" />,
      href: '/food',
    },
    {
      title: 'Pharmacy',
      icon: <Pill className="h-10 w-10" />,
      href: '/pharmacy',
    },
    {
      title: 'Services',
      icon: <ConciergeBell className="h-10 w-10" />,
      href: '/services',
    },
    {
      title: 'Tobacco',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="16" y1="12" x2="22" y2="12" />
          <polyline points="18 10 20 12 18 14" />
          <path d="M2 12h2" />
          <path d="M6 12h2" />
          <path d="M10 12h2" />
          <path d="M18 8V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1" />
        </svg>
      ),
      href: '/tobacco',
    },
];


export default function CustomerDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
         <div className="w-full max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold tracking-tight mb-6">Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.title}
                href={category.href}
                icon={category.icon}
                title={category.title}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
