import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RenderForm } from '@/components/form/RenderForm';
import { Card } from '@/components/ui/Card';
import { detectDefaultCountry, type CountryCode } from '@/config/currencies';
import { registerForm } from '@/config/forms/auth.form';
import { ROUTES } from '@/config/routes';
import { useRegisterMutation } from '../authApi';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const detectedCountry = useMemo(() => detectDefaultCountry(), []);

  const handleSubmit = async (values: {
    name: string;
    email: string;
    phone: string;
    country: CountryCode;
    password: string;
    accountType: 'CUSTOMER' | 'SELLER';
  }) => {
    const res = await register(values);
    if ('data' in res) {
      navigate(values.accountType === 'SELLER' ? ROUTES.portal : ROUTES.home, { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-xl py-8 sm:py-12">
      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-ink">Create your account</h1>
        <p className="mt-1 mb-6 text-sm text-ink-secondary">
          Already registered?{' '}
          <Link to={ROUTES.login} className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>

        <RenderForm
          config={registerForm}
          initialValues={{ country: detectedCountry }}
          isSubmitting={isLoading}
          onSubmit={handleSubmit}
        />
      </Card>
    </div>
  );
}
