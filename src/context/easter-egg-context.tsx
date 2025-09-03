
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface EasterEggContextType {
  isVisible: boolean;
  showPrompt: () => void;
  hidePrompt: () => void;
}

const EasterEggContext = createContext<EasterEggContextType | undefined>(undefined);

export const EasterEggProvider = ({ children }: { children: ReactNode }) => {
  const [isVisible, setIsVisible] = useState(false);

  const showPrompt = () => setIsVisible(true);
  const hidePrompt = () => setIsVisible(false);

  return (
    <EasterEggContext.Provider value={{ isVisible, showPrompt, hidePrompt }}>
      {children}
    </EasterEggContext.Provider>
  );
};

export const useEasterEgg = () => {
  const context = useContext(EasterEggContext);
  if (context === undefined) {
    throw new Error('useEasterEgg must be used within an EasterEggProvider');
  }
  return context;
};
