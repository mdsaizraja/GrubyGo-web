import { SignUpForm } from '@/components/auth/sign-up-form';
import { Suspense } from 'react';

function SignUpPageContent() {
  return <SignUpForm />;
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignUpPageContent />
    </Suspense>
  );
}
