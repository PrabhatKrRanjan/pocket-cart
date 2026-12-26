import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPinIcon, PencilSimpleIcon, PlusIcon, SquaresFourIcon, TrashIcon } from '@phosphor-icons/react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { COUNTRY_SELECT_OPTIONS, getCountryMeta, type CountryCode } from '@/config/currencies';
import { ROUTES } from '@/config/routes';
import { setLocaleByCountry } from '@/features/preferences/preferencesSlice';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AddressFormWithPincode } from '../components/AddressFormWithPincode';
import type { Address } from '../authStorage';
import {
  useAddAddressMutation,
  useDeleteAddressMutation,
  useGetMeQuery,
  useUpdateAddressMutation,
  useUpdateProfileMutation,
} from '../authApi';

export default function AccountPage() {
  const dispatch = useAppDispatch();
  const cachedUser = useAppSelector((s) => s.auth.user);
  const currentCountry = useAppSelector((s) => s.preferences.country);
  const { data: meRes } = useGetMeQuery();
  const user = meRes?.data ?? cachedUser;
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addAddress, { isLoading: isAdding }] = useAddAddressMutation();
  const [updateAddress, { isLoading: isUpdating }] = useUpdateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();
  const [updateProfile] = useUpdateProfileMutation();

  const openAddModal = () => {
    setEditingAddress(null);
    setModalOpen(true);
  };

  const openEditModal = (addr: Address) => {
    setEditingAddress(addr);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingAddress(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Account"
        description="Manage your profile details and saved delivery addresses."
        actions={
          <div className="flex items-center gap-2">
            {(user?.role === 'SELLER' || user?.role === 'ADMIN') && (
              <Link
                to={ROUTES.portal}
                className={buttonClasses({ variant: 'brand', size: 'sm' })}
              >
                <SquaresFourIcon className="h-4 w-4" weight="bold" />
                Open Portal
              </Link>
            )}
            <Link to={ROUTES.orders} className={buttonClasses({ variant: 'outline', size: 'sm' })}>
              View Orders
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <Badge tone="brand">{user?.role}</Badge>
          <h2 className="mt-3 text-xl font-bold text-ink">{user?.name}</h2>
          <p className="mt-1 text-sm text-ink-secondary">{user?.email}</p>
          {user?.phone && <p className="mt-1 font-mono text-xs text-ink-muted">{user.phone}</p>}
          <div className="mt-5 border-t border-border pt-4">
            <Select
              id="account-country"
              label="Country & currency"
              value={user?.country ?? currentCountry}
              options={COUNTRY_SELECT_OPTIONS}
              onChange={(ev) => {
                const next = ev.target.value as CountryCode;
                const meta = getCountryMeta(next);
                dispatch(setLocaleByCountry(next));
                void updateProfile({ country: next, currency: meta.currency });
              }}
            />
          </div>
          <div className="mt-5 flex flex-col gap-2 border-t border-border pt-4 text-sm">
            <Link to={ROUTES.wishlist} className="font-medium text-ink hover:text-brand-700">
              Saved Wishlist
            </Link>
            <Link to={ROUTES.cart} className="font-medium text-ink hover:text-brand-700">
              Shopping Cart
            </Link>
            <Link to={ROUTES.orders} className="font-medium text-ink hover:text-brand-700">
              Orders & Live Tracking
            </Link>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Saved Delivery Addresses</h2>
            <Button size="sm" onClick={openAddModal}>
              <PlusIcon className="h-4 w-4" weight="bold" />
              Add address
            </Button>
          </div>

          {!user?.addresses.length ? (
            <EmptyState
              title="No saved addresses"
              description="Save a home or work address for one-click checkout."
              icon={<MapPinIcon className="h-6 w-6" weight="duotone" />}
              action={
                <Button size="sm" onClick={openAddModal}>
                  Add your first address
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {user.addresses.map((addr) => (
                <Card key={addr.id} className="flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-ink">{addr.label}</span>
                        {addr.isDefault && <Badge tone="success">Default</Badge>}
                      </div>
                      <div className="flex items-center gap-1">
                        <IconButton
                          tone="ghost"
                          aria-label={`Edit ${addr.label} address`}
                          onClick={() => openEditModal(addr)}
                          className="text-ink-muted hover:text-brand-700"
                        >
                          <PencilSimpleIcon className="h-4 w-4" weight="bold" />
                        </IconButton>
                        <IconButton
                          tone="ghostDanger"
                          aria-label={`Delete ${addr.label} address`}
                          onClick={() => void deleteAddress(addr.id)}
                          className="text-ink-muted"
                        >
                          <TrashIcon className="h-4 w-4" weight="bold" />
                        </IconButton>
                      </div>
                    </div>
                    <p className="mt-2 text-sm font-medium text-ink">{addr.fullName}</p>
                    <p className="mt-0.5 text-sm text-ink-secondary">
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ''}
                    </p>
                    <p className="text-sm text-ink-secondary">
                      {addr.district && addr.district !== addr.city ? `${addr.district}, ` : ''}
                      {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="text-xs font-medium text-ink-muted">{addr.country}</p>
                    <p className="mt-1 font-mono text-xs text-ink-muted">{addr.phone}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingAddress ? `Edit ${editingAddress.label} address` : 'Add delivery address'}
        description="Enter your PIN code to auto-fill country, state, district, and locality."
        maxWidth="lg"
      >
        <AddressFormWithPincode
          key={editingAddress?.id ?? 'new'}
          initialAddress={editingAddress ?? undefined}
          defaultFullName={user?.name ?? ''}
          defaultPhone={user?.phone ?? ''}
          isSubmitting={isAdding || isUpdating}
          onCancel={closeModal}
          onSubmit={async (values) => {
            const res = editingAddress
              ? await updateAddress({ addressId: editingAddress.id, body: values })
              : await addAddress(values);
            if ('data' in res) closeModal();
          }}
        />
      </Modal>
    </div>
  );
}
