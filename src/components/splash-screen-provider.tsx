"use client";

import { useState, useEffect } from 'react';
import SplashScreen from './splash-screen';

export default function SplashScreenProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000); // Show splash screen for 3 seconds

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <SplashScreen
        isFinished={!showSplash}
      />
      {!showSplash && children}
    </>
  );
}
