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
    // Session storage check to only show splash screen once per session
    if (sessionStorage.getItem('splashScreenShown')) {
      setShowSplash(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowSplash(false);
      sessionStorage.setItem('splashScreenShown', 'true');
    }, 2000); // Show splash screen for 2 seconds

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashScreen isFinished={!showSplash} />;
  }

  return <>{children}</>;
}
