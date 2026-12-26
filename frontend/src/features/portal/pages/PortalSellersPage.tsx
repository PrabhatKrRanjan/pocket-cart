import { useMemo, useState } from 'react';
import { PlusIcon } from '@phosphor-icons/react';
import { useAppSelector } from '@/app/hooks';
import { RenderForm } from '@/components/form/RenderForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfigTable } from '@/components/table/ConfigTable';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { sellerForm } from '@/config/forms/portal.form';
import { createPortalSellersTable } from '@/config/tables/portalSellers.table';
import { useGetSellersQuery } from '@/features/catalog/catalogApi';
import { getErrorMessage } from '@/utils/error';
import { useCreateSellerMutation, useDeleteSellerMutation } from '../portalApi';

export default function PortalSellersPage() {
  const user = useAppSelector((s) => s.auth.user);
  const isAdmin = user?.role === 'ADMIN';
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading, error, refetch } = useGetSellersQuery();
  const [createSeller, { isLoading: isCreating }] = useCreateSellerMutation();
  const [deleteSeller] = useDeleteSellerMutation();

  const tableConfig = useMemo(
    () =>
      createPortalSellersTable({
        isAdmin,
        onDelete: (id) => void deleteSeller(id),
      }),
    [isAdmin, deleteSeller],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verified Sellers"
        description="Merchants competing across PocketCart product pages."
        actions={
          isAdmin && (
            <Button variant="brand" size="sm" onClick={() => setModalOpen(true)}>
              <PlusIcon className="h-4 w-4" weight="bold" />
              Add seller
            </Button>
          )
        }
      />
      <ConfigTable
        config={tableConfig}
        rows={data?.data ?? []}
        isLoading={isLoading}
        error={error ? getErrorMessage(error) : null}
        onRetry={() => void refetch()}
      />
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add marketplace seller" maxWidth="lg">
        <RenderForm
          config={sellerForm}
          isSubmitting={isCreating}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            const res = await createSeller(values);
            if ('data' in res) setModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
