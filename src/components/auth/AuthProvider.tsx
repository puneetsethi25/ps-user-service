"use client";

import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import { Amplify } from "aws-amplify";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { signOut, fetchAuthSession } from "aws-amplify/auth";

import awsExports from "@/components/auth/amplify-config";
import { renewSessionToken } from "@/ai/flows/renew-session-token";

// Configure Amplify for client-side rendering, enabling SSR support.
Amplify.configure({ ...awsExports, ssr: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const router = useRouter();

  const handleSignOut = async (showToast: boolean = false) => {
    if (showToast) {
       toast({
        title: "Session Expired",
        description: "Your session has expired. You have been signed out.",
        variant: "destructive",
      });
    }
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  useEffect(() => {
    const intervalId = setInterval(async () => {
      try {
        const session = await fetchAuthSession();
        // If there's no session, there's no user signed in, so we just return.
        if (!session.tokens) {
          return;
        }

        const { idToken } = session.tokens;
        if (!idToken) {
          await handleSignOut();
          return;
        }
        
        const result = await renewSessionToken({
          token: idToken.toString(),
          expiry: idToken.payload.exp || 0,
        });

        if (!result.isValid) {
          await handleSignOut(true);
        }
      } catch (error) {
        // This can happen if the user is not authenticated.
        // We can safely ignore it as the UI will handle the unauthenticated state.
        if ((error as Error).name !== 'UserUnAuthenticatedException') {
            console.error("Error during session check:", error);
        }
      }
    }, 5 * 60 * 1000); // Check every 5 minutes

    return () => clearInterval(intervalId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Authenticator.Provider>{children}</Authenticator.Provider>;
}
