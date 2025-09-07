'use client';

import { Twitter, Facebook, Instagram } from 'lucide-react';
import Logo from './logo';
import { Button } from './ui/button';
import { useState, useEffect } from 'react';

export default function Footer() {
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="bg-muted text-muted-foreground border-t">
      <div className="container mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <Logo />
          <div className="flex gap-4">
            <Button variant="ghost" size="icon">
              <Twitter className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Facebook className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Instagram className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <div className="mt-6 text-center text-sm border-t border-border pt-6">
          <p>&copy; {year} GrubyGo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
