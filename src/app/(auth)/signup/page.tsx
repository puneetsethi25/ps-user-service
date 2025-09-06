import { SignUpForm } from './_components/signup-form';
import { Suspense } from 'react';

export default function SignUpPage() {
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  );
}
