import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { StorefrontIcon } from '@phosphor-icons/react';
import { RenderForm } from '@/components/form/RenderForm';
import { detectDefaultCountry, type CountryCode } from '@/config/currencies';
import { registerForm, sellerRegisterForm } from '@/config/forms/auth.form';
import { ROUTES } from '@/config/routes';
import { useRegisterMutation } from '../authApi';
import { AuthSplitCard } from '../components/AuthSplitCard';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [register, { isLoading }] = useRegisterMutation();
  const detectedCountry = useMemo(() => detectDefaultCountry(), []);

  const isSellerMode = searchParams.get('role') === 'seller';

  const handleSubmit = async (values: {
    name: string;
    email: string;
    phone: string;
    country: CountryCode;
    password: string;
  }) => {
    const accountType = isSellerMode ? 'SELLER' : 'CUSTOMER';
    const res = await register({ ...values, accountType });
    if ('data' in res) {
      navigate(isSellerMode ? ROUTES.portal : ROUTES.home, { replace: true });
    }
  };

  return (
    <AuthSplitCard
      variant={isSellerMode ? 'seller' : 'shopper'}
      title={isSellerMode ? 'Become a Seller' : "Looks like you're new here!"}
      subtitle={
        isSellerMode
          ? 'Create your seller account to list products and manage orders.'
          : 'Sign up to get started with wishlists, fast checkout, and order tracking.'
      }
      className="max-w-[920px]"
    >
      <RenderForm
        key={isSellerMode ? 'seller' : 'shopper'}
        config={isSellerMode ? sellerRegisterForm : registerForm}
        initialValues={{ country: detectedCountry }}
        isSubmitting={isLoading}
        onSubmit={handleSubmit}
      />

      <div className="mt-7 space-y-3 border-t border-border pt-5 text-center text-sm">
        {isSellerMode ? (
          <>
            <p className="text-ink-secondary">
              Already have a seller account?{' '}
              <Link
                to={ROUTES.sellerLogin}
                className="font-semibold text-brand-600 hover:underline"
              >
                Sign in as a seller
              </Link>
            </p>
            <p className="text-xs text-ink-muted">
              Just here to shop?{' '}
              <Link to={ROUTES.register} className="font-semibold text-ink hover:underline">
                Create a shopper account
              </Link>
            </p>
          </>
        ) : (
          <>
            <p className="text-ink-secondary">
              Existing User?{' '}
              <Link to={ROUTES.login} className="font-semibold text-brand-600 hover:underline">
                Log in
              </Link>
            </p>
            <div className="pt-1">
              <Link
                to={ROUTES.sellerRegister}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
              >
                <StorefrontIcon className="h-3.5 w-3.5" weight="regular" />
                Register as a seller
              </Link>
            </div>
          </>
        )}
      </div>
    </AuthSplitCard>
  );
}
