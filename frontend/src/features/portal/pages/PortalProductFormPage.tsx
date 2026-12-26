import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RenderForm } from '@/components/form/RenderForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { buildProductForm, type ProductFormValues } from '@/config/forms/product.form';
import { ROUTES } from '@/config/routes';
import {
  useGetCategoriesQuery,
  useGetProductDetailQuery,
  useGetSellersQuery,
} from '@/features/catalog/catalogApi';
import { useCreateProductMutation, useUpdateProductMutation } from '../portalApi';

const splitLines = (text: string | undefined) =>
  (text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export default function PortalProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: categoriesRes, isLoading: catsLoading } = useGetCategoriesQuery();
  const { data: sellersRes, isLoading: sellersLoading } = useGetSellersQuery();
  const { data: existingRes, isLoading: productLoading } = useGetProductDetailQuery(id ?? '', {
    skip: !id,
  });
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const sellers = useMemo(() => sellersRes?.data ?? [], [sellersRes]);
  const formConfig = useMemo(
    () =>
      buildProductForm({
        categories: (categoriesRes?.data ?? []).map((c) => ({ value: c.slug, label: c.name })),
        sellers: sellers.map((s) => ({ value: s.id, label: s.name })),
        isEdit,
      }),
    [categoriesRes, sellers, isEdit],
  );

  const initialValues = useMemo<Partial<ProductFormValues> | undefined>(() => {
    const p = existingRes?.data;
    if (!p) return undefined;
    const firstOffer = p.sellerOffers[0];
    return {
      title: p.title,
      sku: p.sku,
      brand: p.brand,
      categorySlug: p.categorySlug,
      summary: p.summary,
      description: p.description,
      imagesText: p.images.join('\n'),
      highlightsText: p.highlights.join('\n'),
      tagsText: p.tags.join(', '),
      sellerId: firstOffer?.sellerId ?? sellers[0]?.id ?? '',
      price: firstOffer ? firstOffer.priceCents / 100 : 79,
      mrp: firstOffer ? firstOffer.mrpCents / 100 : 119,
      stock: firstOffer?.stock ?? 25,
      deliveryDays: firstOffer?.deliveryDays ?? 3,
      isFeatured: p.isFeatured,
      isSuggested: p.isSuggested,
    };
  }, [existingRes, sellers]);

  if (catsLoading || sellersLoading || (isEdit && productLoading)) {
    return <Skeleton className="h-[520px] rounded-xl" />;
  }

  const handleSubmit = async (values: ProductFormValues) => {
    const images = splitLines(values.imagesText).filter(
      (url) => url.startsWith('http://') || url.startsWith('https://'),
    );
    const secondarySeller = sellers.find((s) => s.id !== values.sellerId);
    const payload = {
      title: values.title,
      sku: values.sku.toUpperCase(),
      brand: values.brand,
      categorySlug: values.categorySlug,
      summary: values.summary,
      description: values.description,
      highlights: splitLines(values.highlightsText),
      specs: [
        { group: 'Overview', label: 'Brand', value: values.brand },
        { group: 'Protection', label: 'Returns', value: '7-day easy replacement' },
      ],
      tags: (values.tagsText ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      images,
      isFeatured: values.isFeatured ?? true,
      isSuggested: values.isSuggested ?? true,
      sellerOffers: [
        {
          sellerId: values.sellerId,
          price: values.price,
          mrp: values.mrp,
          stock: values.stock,
          deliveryDays: values.deliveryDays,
          shippingLabel: 'Free Express Delivery',
          codAvailable: true,
          warranty: '1 year brand warranty',
          returnPolicy: '7-day easy replacement',
          active: true,
        },
        ...(secondarySeller
          ? [
              {
                sellerId: secondarySeller.id,
                price: values.price + 4,
                mrp: Math.max(values.mrp, values.price + 4),
                stock: Math.max(5, values.stock - 3),
                deliveryDays: values.deliveryDays + 1,
                shippingLabel: 'Standard Tracked Air',
                codAvailable: true,
                warranty: '1 year seller protection',
                returnPolicy: '7-day standard return',
                active: true,
              },
            ]
          : []),
      ],
    };

    const res =
      isEdit && id ? await updateProduct({ id, body: payload }) : await createProduct(payload);
    if ('data' in res) navigate(ROUTES.portalProducts);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Product' : 'Add New Product'}
        description="Provide multiple image URLs for the swipeable PDP gallery. A secondary verified seller offer is automatically attached for comparison when available."
        backTo={ROUTES.portalProducts}
        backLabel="All products"
      />
      <Card className="p-6">
        <RenderForm
          key={`${id ?? 'new'}-${existingRes?.data.id ?? 'init'}`}
          config={formConfig}
          initialValues={initialValues}
          isSubmitting={isCreating || isUpdating}
          onCancel={() => navigate(ROUTES.portalProducts)}
          onSubmit={handleSubmit}
        />
      </Card>
    </div>
  );
}
