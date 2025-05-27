"use client";

import type React from 'react';
import { useEffect, useState } from 'react';

// This component ensures that any logic relying on browser-specific APIs (like localStorage)
// runs only on the client-side after hydration.
export function Providers({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    // You can render a loading spinner or null here if needed
    return null; 
  }

  return <>{children}</>;
}
