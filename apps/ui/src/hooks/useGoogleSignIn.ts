'use client';

import { useEffect, useState } from 'react';

// Signing in with Google leaves the app, so the button stays loading until then
export function useGoogleSignIn() {
  const [isRedirecting, setIsRedirecting] = useState(false);

  // coming back with the browser's back button restores the page as it was left
  useEffect(() => {
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) setIsRedirecting(false);
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const signInWithGoogle = () => {
    setIsRedirecting(true);
    window.location.href = `${process.env.NEXT_PUBLIC_SERVER_URL}/auth/google`;
  };

  return { isRedirecting, signInWithGoogle };
}
