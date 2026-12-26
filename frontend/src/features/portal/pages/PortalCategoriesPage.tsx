import { useMemo, useState } from 'react';
import { PlusIcon } from '@phosphor-icons/react';
import { useAppSelector } from '@/app/hooks';
import { RenderForm } from '@/components/form/RenderForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfigTable } from '@/components/table/ConfigTable';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { categoryForm } from '@/config/forms/portal.form';
import { createPortalCategoriesTable } from '@/config/tables/portalCategories.table';
import { useGetCategoriesQuery } from '@/features/catalog/catalogApi';
import { getErrorMessage } from '@/utils/error';
import { useCreateCategoryMutation, useDeleteCategoryMutation } from '../portalApi';

export default function PortalCategoriesPage() {
  const user = useAppSelector((s) => s.auth.user);
  const isAdmin = user?.role === 'ADMIN';
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading, error, refetch } = useGetCategoriesQuery();
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const tableConfig = useMemo(
    () =>
      createPortalCategoriesTable({
        isAdmin,
        onDelete: (id) => void deleteCategory(id),
      }),
    [isAdmin, deleteCategory],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Categories power the storefront ribbon and category-wise horizontal shelves."
        actions={
          isAdmin && (
            <Button variant="brand" size="sm" onClick={() => setModalOpen(true)}>
              <PlusIcon className="h-4 w-4" weight="bold" />
              New category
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
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create category" maxWidth="lg">
        <RenderForm
          config={categoryForm}
          isSubmitting={isCreating}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            const res = await createCategory(values);
            if ('data' in res) setModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
