import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheckIcon, ShoppingBagIcon, StorefrontIcon, UserIcon } from '@phosphor-icons/react';
import { RenderForm } from '@/components/form/RenderForm';
import { Card } from '@/components/ui/Card';
import { loginForm } from '@/config/forms/auth.form';
import { ROUTES } from '@/config/routes';
import { useLoginMutation } from '../authApi';

const DEMO_ACCOUNTS = [
  {
    label: 'Customer',
    email: 'ananya@pocketcart.demo',
    note: 'Shop, wishlist, checkout & track',
    icon: UserIcon,
  },
  {
    label: 'Seller',
    email: 'seller@pocketcart.demo',
    note: 'Storefront + Seller Portal',
    icon: StorefrontIcon,
  },
  {
    label: 'Admin',
    email: 'admin@pocketcart.demo',
    note: 'Full Portal + Dummy API import',
    icon: ShieldCheckIcon,
  },
] as const;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();
  const [preset, setPreset] = useState<{ key: number; email: string; password: string }>({
    key: 0,
    email: '',
    password: '',
  });

  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? ROUTES.home;

  const handleSubmit = async (values: { email: string; password: string }) => {
    const res = await login(values);
    if ('data' in res) {
      const role = res.data?.data.user.role;
      if (redirectTo === ROUTES.home && (role === 'SELLER' || role === 'ADMIN')) {
        navigate(ROUTES.portal, { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 py-8 lg:grid-cols-2 lg:py-14">
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          <ShoppingBagIcon className="h-3.5 w-3.5" weight="fill" />
          PocketCart Account
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Sign in to save wishlists, chat with sellers, and track every order live.
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary">
          Use one of the seeded demo accounts below to explore the full buyer journey or jump straight into the Seller & Admin Portal.
        </p>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map(({ label, email, note, icon: Icon }) => (
            <button
              key={email}
              type="button"
              onClick={() =>
                setPreset({
                  key: Date.now(),
                  email,
                  password: 'PocketDemo@123',
                })
              }
              className="flex cursor-pointer flex-col items-start rounded-xl border border-border bg-surface p-3.5 text-left transition-all hover:border-brand-600 hover:bg-brand-50/40"
            >
              <Icon className="h-5 w-5 text-brand-600" weight="duotone" />
              <span className="mt-2 text-sm font-bold text-ink">{label}</span>
              <span className="mt-0.5 text-[11px] text-ink-secondary">{note}</span>
            </button>
          ))}
        </div>
      </div>

      <Card className="p-6 sm:p-8">
        <h2 className="mb-1 text-xl font-bold text-ink">Welcome back</h2>
        <p className="mb-6 text-sm text-ink-secondary">
          New to PocketCart?{' '}
          <Link to={ROUTES.register} className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </p>

        <RenderForm
          key={preset.key}
          config={loginForm}
          initialValues={{ email: preset.email, password: preset.password }}
          isSubmitting={isLoading}
          onSubmit={handleSubmit}
        />

        <p className="mt-4 text-center font-mono text-[11px] text-ink-muted">
          Demo password: PocketDemo@123
        </p>
      </Card>
    </div>
  );
}
