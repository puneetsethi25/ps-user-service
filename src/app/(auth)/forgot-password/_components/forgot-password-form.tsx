"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { resetPassword, confirmResetPassword } from 'aws-amplify/auth';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const requestSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
});

const confirmSchema = z.object({
  code: z.string().min(1, { message: 'Code is required.' }),
  newPassword: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
});

export function ForgotPasswordForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');

  const requestForm = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: { email: '' },
  });

  const confirmForm = useForm<z.infer<typeof confirmSchema>>({
    resolver: zodResolver(confirmSchema),
    defaultValues: { code: '', newPassword: '' },
  });

  async function handleRequestSubmit(values: z.infer<typeof requestSchema>) {
    setIsLoading(true);
    try {
      await resetPassword({ username: values.email });
      toast({
        title: 'Code Sent',
        description: 'A confirmation code has been sent to your email.',
      });
      setUsername(values.email);
      setStep(2);
    } catch (error) {
      console.error('Error requesting password reset', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({
        variant: 'destructive',
        title: 'Error',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleConfirmSubmit(values: z.infer<typeof confirmSchema>) {
    setIsLoading(true);
    try {
      await confirmResetPassword({
        username,
        confirmationCode: values.code,
        newPassword: values.newPassword,
      });
      toast({
        title: 'Success',
        description: 'Your password has been reset. Please log in.',
      });
      router.push('/login');
    } catch (error) {
      console.error('Error confirming password reset', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({
        variant: 'destructive',
        title: 'Error',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (step === 2) {
    return (
      <Card className="shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">Reset Your Password</CardTitle>
          <CardDescription>Enter the code from your email and a new password.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...confirmForm}>
            <form onSubmit={confirmForm.handleSubmit(handleConfirmSubmit)} className="space-y-6">
              <FormField control={confirmForm.control} name="code" render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirmation Code</FormLabel>
                  <FormControl><Input placeholder="123456" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={confirmForm.control} name="newPassword" render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl><Input type="password" placeholder="••••••••" {...field} className="pl-10" /></FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}/>
              <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : 'Reset Password'}
                {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-2xl">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-primary">Forgot Password?</CardTitle>
        <CardDescription>Enter your email to receive a reset code.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...requestForm}>
          <form onSubmit={requestForm.handleSubmit(handleRequestSubmit)} className="space-y-6">
            <FormField control={requestForm.control} name="email" render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <FormControl><Input placeholder="name@example.com" {...field} className="pl-10" /></FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}/>
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : 'Send Code'}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex justify-center">
        <Link href="/login" passHref>
          <Button variant="link" className="text-sm font-normal text-muted-foreground hover:text-primary">
            Back to Sign In
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
