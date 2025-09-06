"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { confirmSignUp, resendSignUpCode } from 'aws-amplify/auth';
import { ArrowRight, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  code: z.string().min(6, { message: 'Verification code must be 6 digits.' }),
});

interface VerifyFormProps {
  username: string;
}

export function VerifyForm({ username }: VerifyFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const { isSignUpComplete } = await confirmSignUp({
        username,
        confirmationCode: values.code,
      });
      if (isSignUpComplete) {
        toast({
          title: 'Account Verified!',
          description: 'Your account has been successfully verified. Please log in.',
        });
        router.push('/login');
      }
    } catch (error) {
      console.error('Error confirming sign up', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }
  
  async function handleResendCode() {
    setIsResending(true);
    try {
      await resendSignUpCode({ username });
      toast({
        title: 'Code Sent',
        description: 'A new verification code has been sent to your email.',
      });
    } catch (error) {
      console.error('Error resending code', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to resend verification code.',
      });
    } finally {
      setIsResending(false);
    }
  }

  return (
    <Card className="shadow-2xl">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-primary">Verify Your Email</CardTitle>
        <CardDescription>Enter the code sent to {username}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Verification Code</FormLabel>
                  <FormControl>
                    <Input placeholder="123456" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : 'Verify Account'}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardContent className="flex justify-center">
        <Button variant="link" onClick={handleResendCode} disabled={isResending} className="text-sm font-normal text-muted-foreground hover:text-primary">
            {isResending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Didn&apos;t receive a code? Resend
        </Button>
      </CardContent>
    </Card>
  );
}
