'use client';

import LoginForm from '@/components/login-form';
import { useEffect, useState } from 'react';

export default function LoginPage() {
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-grow flex items-center justify-center p-4 sm:p-8 bg-gray-50">
        <LoginForm />
      </main>
      <footer className="text-center p-4 text-sm text-gray-500">
        &copy; {year} GrubyGo. All rights reserved.
      </footer>
    </div>
  );
}
