"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { fetchUserAttributes, signOut, fetchAuthSession } from 'aws-amplify/auth';
import { Loader2, LogOut, User, Mail, Smartphone, Server, Code } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

type UserAttributes = {
  sub?: string;
  email?: string;
  email_verified?: string;
  phone_number?: string;
  phone_number_verified?: string;
  [key: string]: string | undefined;
};

export default function ProfilePage() {
  const { authStatus, user } = useAuthenticator(context => [context.authStatus, context.user]);
  const router = useRouter();
  const { toast } = useToast();
  const [attributes, setAttributes] = useState<UserAttributes | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [isApiLoading, setIsApiLoading] = useState(true);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to sign out.' });
    }
  }, [router, toast]);
  
  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.replace('/login');
    } else if (authStatus === 'authenticated') {
      const fetchProfileData = async () => {
        setIsLoading(true);
        setIsApiLoading(true);
        try {
          // Fetch user attributes
          const userAttributes = await fetchUserAttributes();
          setAttributes(userAttributes);

          // Call protected API
          const session = await fetchAuthSession();
          const token = session.tokens?.idToken?.toString();
          if (!token) throw new Error('No auth token found');
          
          const response = await fetch('/api/user-data', {
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.message || 'API call failed');
          setApiResponse(data.message);
          
        } catch (error) {
          console.error('Error on profile page:', error);
          const errorMessage = error instanceof Error ? error.message : String(error);
          toast({ variant: 'destructive', title: 'Error', description: `Could not load profile data: ${errorMessage}` });
          if (errorMessage.includes('token')) {
             handleSignOut();
          }
        } finally {
          setIsLoading(false);
          setIsApiLoading(false);
        }
      };

      fetchProfileData();
    }
  }, [authStatus, router, toast, handleSignOut]);

  if (authStatus === 'configuring' || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (authStatus !== 'authenticated') {
    return null;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl animate-in fade-in-50 duration-500">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-3xl font-bold text-primary">Your Profile</CardTitle>
            <CardDescription>Welcome back! Here is your information.</CardDescription>
          </div>
          <Button onClick={handleSignOut} size="sm" variant="outline">
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 rounded-lg border p-4">
             <div className="flex items-center gap-4">
              <User className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                <p className="text-base font-semibold text-foreground">{`${attributes?.given_name} ${attributes?.family_name}`}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-4">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-base font-semibold text-foreground">{attributes?.email}</p>
              </div>
              {attributes?.email_verified === 'true' && <Badge variant="secondary" className="bg-primary/10 text-primary">Verified</Badge>}
            </div>
            {attributes?.phone_number && (
              <>
                <Separator />
                <div className="flex items-center gap-4">
                  <Smartphone className="h-5 w-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">Phone Number</p>
                    <p className="text-base font-semibold text-foreground">{attributes.phone_number}</p>
                  </div>
                  {attributes?.phone_number_verified === 'true' && <Badge variant="secondary" className="bg-primary/10 text-primary">Verified</Badge>}
                </div>
              </>
            )}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-lg font-semibold flex items-center gap-2"><Server className="h-5 w-5 text-primary" /> API Call Status</h3>
            <div className="rounded-md border bg-secondary/50 p-4 font-mono text-sm text-secondary-foreground min-h-[4rem] flex items-center">
              {isApiLoading ? <Skeleton className="h-4 w-3/4" /> : <pre className="whitespace-pre-wrap">{apiResponse}</pre>}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold flex items-center gap-2"><Code className="h-5 w-5 text-primary" /> Cognito User Data</h3>
            <div className="rounded-md border bg-secondary/50 p-4 font-mono text-sm text-secondary-foreground">
              {isLoading ? (
                <>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </>
              ) : (
                <pre className="whitespace-pre-wrap">{JSON.stringify({ user, attributes }, null, 2)}</pre>
              )}
            </div>
          </div>

        </CardContent>
        <CardFooter>
            <p className="text-xs text-muted-foreground text-center w-full">Session is automatically monitored for validity. You will be logged out if it expires.</p>
        </CardFooter>
      </Card>
    </div>
  );
}
