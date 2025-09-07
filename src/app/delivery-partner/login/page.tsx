import PartnerLoginForm from '@/components/partner-login-form';

export default function DeliveryPartnerLoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8">
      <PartnerLoginForm
        title="Delivery Partner Login"
        description="Enter your credentials to access your delivery partner account."
      />
    </main>
  );
}
