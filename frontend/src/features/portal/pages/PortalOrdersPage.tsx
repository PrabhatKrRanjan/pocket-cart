import { useMemo, useState } from 'react';
import { RenderForm } from '@/components/form/RenderForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfigTable } from '@/components/table/ConfigTable';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { trackingUpdateForm } from '@/config/forms/portal.form';
import { createPortalOrdersTable } from '@/config/tables/portalOrders.table';
import { ORDER_STATUS_BADGE, type OrderStatus } from '@/constants/domain';
import type { Order } from '@/features/orders/ordersApi';
import { useCurrency } from '@/hooks/useCurrency';
import { getErrorMessage } from '@/utils/error';
import { useGetPortalOrdersQuery, useUpdateOrderStatusMutation } from '../portalApi';

const NEXT_STAGE_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  PLACED: 'CONFIRMED',
  CONFIRMED: 'PACKED',
  PACKED: 'SHIPPED',
  SHIPPED: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

export default function PortalOrdersPage() {
  const { formatMoney } = useCurrency();
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { data, isLoading, error, refetch } = useGetPortalOrdersQuery(
    statusFilter ? { status: statusFilter } : undefined,
  );
  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

  const tableConfig = useMemo(
    () =>
      createPortalOrdersTable({
        formatMoney,
        onSelectOrder: setSelectedOrder,
      }),
    [formatMoney],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders & Tracking Console"
        description="Advance customer packages in real time. Updates push instantaneously to the customer's tracking timeline."
        actions={
          <div className="w-44">
            <Select
              id="portal-orders-status"
              label="Filter orders by status"
              srOnlyLabel
              compact
              placeholder="All statuses"
              value={statusFilter}
              onChange={(ev) => setStatusFilter(ev.target.value)}
              options={Object.entries(ORDER_STATUS_BADGE).map(([key, cfg]) => ({
                value: key,
                label: cfg.label,
              }))}
            />
          </div>
        }
      />

      <ConfigTable
        config={tableConfig}
        rows={data?.data ?? []}
        isLoading={isLoading}
        error={error ? getErrorMessage(error) : null}
        onRetry={() => void refetch()}
      />

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Update tracking for ${selectedOrder?.orderNumber ?? ''}`}
        description="Customers watching the live tracking screen receive this update immediately."
      >
        {selectedOrder && (
          <RenderForm
            key={selectedOrder.id}
            config={trackingUpdateForm}
            initialValues={{
              status: NEXT_STAGE_MAP[selectedOrder.status] ?? 'DELIVERED',
              courierName: selectedOrder.courierName,
              location: `${selectedOrder.shippingAddress.city} Hub`,
            }}
            isSubmitting={isUpdating}
            onCancel={() => setSelectedOrder(null)}
            onSubmit={async (values) => {
              const res = await updateStatus({
                id: selectedOrder.id,
                status: values.status,
                location: values.location,
                title: values.title || undefined,
                description: values.description || undefined,
                courierName: values.courierName || undefined,
              });
              if ('data' in res) setSelectedOrder(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
