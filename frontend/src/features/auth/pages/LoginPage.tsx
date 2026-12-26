import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { StorefrontIcon } from '@phosphor-icons/react';
import { RenderForm } from '@/components/form/RenderForm';
import { loginForm } from '@/config/forms/auth.form';
import { ROUTES } from '@/config/routes';
import { useLoginMutation } from '../authApi';
import { AuthSplitCard } from '../components/AuthSplitCard';

const DEV_DEMO_ACCOUNTS = import.meta.env.DEV
  ? ([
      { label: 'Customer', email: 'ananya@pocketcart.demo' },
      { label: 'Seller', email: 'seller@pocketcart.demo' },
      { label: 'Admin', email: 'admin@pocketcart.demo' },
    ] as const)
  : [];

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [login, { isLoading }] = useLoginMutation();
  const [preset, setPreset] = useState<{ key: number; email: string; password: string }>({
    key: 0,
    email: '',
    password: '',
  });

  const isSellerMode = searchParams.get('role') === 'seller';
  const redirectTo = (location.state as { from?: string } | null)?.from ?? ROUTES.home;

  const handleSubmit = async (values: { email: string; password: string }) => {
    const res = await login(values);
    if ('data' in res) {
      const role = res.data?.data.user.role;
      if (isSellerMode || (redirectTo === ROUTES.home && (role === 'SELLER' || role === 'ADMIN'))) {
        navigate(ROUTES.portal, { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    }
  };

  return (
    <AuthSplitCard
      variant={isSellerMode ? 'seller' : 'shopper'}
      title={isSellerMode ? 'Seller Login' : 'Login'}
      subtitle={
        isSellerMode
          ? 'Access your Seller Portal to manage products, offers, and orders.'
          : 'Get access to your Orders, Wishlist and Recommendations.'
      }
    >
      <div className="space-y-5">
        <RenderForm
          key={preset.key}
          config={loginForm}
          initialValues={{ email: preset.email, password: preset.password }}
          isSubmitting={isLoading}
          onSubmit={handleSubmit}
        />

        {import.meta.env.DEV && DEV_DEMO_ACCOUNTS.length > 0 && (
          <div className="rounded-xl border border-dashed border-border-strong bg-canvas px-3.5 py-2.5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Local Dev Quick Fill
            </p>
            <div className="flex flex-wrap gap-1.5">
              {DEV_DEMO_ACCOUNTS.map(({ label, email }) => (
                <button
                  key={email}
                  type="button"
                  onClick={() =>
                    setPreset({ key: Date.now(), email, password: 'PocketDemo@123' })
                  }
                  className="cursor-pointer rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-brand-600 hover:text-brand-600"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 space-y-3 border-t border-border pt-5 text-center text-sm">
        {isSellerMode ? (
          <>
            <p className="text-ink-secondary">
              New seller?{' '}
              <Link
                to={ROUTES.sellerRegister}
                className="font-semibold text-brand-600 hover:underline"
              >
                Register as a seller
              </Link>
            </p>
            <p className="text-xs text-ink-muted">
              Shopping instead?{' '}
              <Link to={ROUTES.login} className="font-semibold text-ink hover:underline">
                Go to shopper login
              </Link>
            </p>
          </>
        ) : (
          <>
            <p className="text-ink-secondary">
              New to PocketCart?{' '}
              <Link to={ROUTES.register} className="font-semibold text-brand-600 hover:underline">
                Create an account
              </Link>
            </p>
            <div className="pt-1">
              <Link
                to={ROUTES.sellerLogin}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
              >
                <StorefrontIcon className="h-3.5 w-3.5" weight="regular" />
                Sign in as a seller
              </Link>
            </div>
          </>
        )}
      </div>
    </AuthSplitCard>
  );
}
