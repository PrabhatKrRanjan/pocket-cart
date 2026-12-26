import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon } from '@phosphor-icons/react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfigTable } from '@/components/table/ConfigTable';
import { buttonClasses } from '@/components/ui/Button';
import { ROUTES } from '@/config/routes';
import { createPortalProductsTable } from '@/config/tables/portalProducts.table';
import { useListProductsQuery } from '@/features/catalog/catalogApi';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { useDeleteProductMutation } from '../portalApi';

export default function PortalProductsPage() {
  const { formatMoney } = useCurrency();
  const { data, isLoading, error, refetch } = useListProductsQuery({ limit: 60, sort: 'newest' });
  const [deleteProduct] = useDeleteProductMutation();

  const tableConfig = useMemo(
    () =>
      createPortalProductsTable({
        formatMoney,
        onDelete: (id) => void deleteProduct(id),
      }),
    [formatMoney, deleteProduct],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products Catalog"
        description="Add, update, or remove products and manage multi-seller inventory."
        actions={
          <Link to={ROUTES.portalProductNew} className={buttonClasses({ variant: 'brand', size: 'sm' })}>
            <PlusIcon className="h-4 w-4" weight="bold" />
            Add product
          </Link>
        }
      />
      <ConfigTable
        config={tableConfig}
        rows={data?.data.items ?? []}
        isLoading={isLoading}
        error={error ? getErrorMessage(error) : null}
        onRetry={() => void refetch()}
      />
    </div>
  );
}
