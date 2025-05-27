"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Check for user preferences in localStorage
    // This needs to be in useEffect to run on the client after hydration
    const userPreferences = localStorage.getItem('userPreferences');
    if (userPreferences) {
      router.replace('/meal-plan');
    } else {
      router.replace('/onboarding');
    }
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="mt-4 text-muted-foreground">Loading your LazyPlate experience...</p>
    </div>
  );
}
