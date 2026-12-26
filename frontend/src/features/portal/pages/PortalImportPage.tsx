import { useState } from 'react';
import { CheckCircleIcon, CloudArrowDownIcon } from '@phosphor-icons/react';
import { RenderForm } from '@/components/form/RenderForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { importDummyForm } from '@/config/forms/portal.form';
import { useImportDummyProductsMutation } from '../portalApi';

export default function PortalImportPage() {
  const [importDummy, { isLoading }] = useImportDummyProductsMutation();
  const [summary, setSummary] = useState<{
    source: string;
    importedCount: number;
    skippedCount?: number;
    importedTitles?: string[];
  } | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dummy API Product Importer"
        description="Pull ready-made multi-image products, categories, specs, and customer reviews directly from DummyJSON or Platzi Fake Store API into MongoDB."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <RenderForm
            config={importDummyForm}
            isSubmitting={isLoading}
            onSubmit={async (values) => {
              const res = await importDummy({
                source: values.source,
                limit: values.limit,
                category: values.category || undefined,
              });
              if ('data' in res && res.data?.data) {
                setSummary(res.data.data);
              }
            }}
          />
        </Card>

        <Card className="space-y-3 p-6 text-sm">
          <CloudArrowDownIcon className="h-7 w-7 text-brand-600" weight="duotone" />
          <h2 className="text-base font-bold text-ink">Supported APIs</h2>
          <div className="space-y-2 text-xs text-ink-secondary">
            <p>
              <strong className="text-ink">DummyJSON:</strong> Multiple images, categories, brands, warranty/return notes, and full review arrays.
            </p>
            <p>
              <strong className="text-ink">Platzi Fake Store:</strong> Multiple gallery images and category linkage for rapid catalog expansion.
            </p>
            <p>
              Duplicates are skipped automatically by external ID, and verified seller offers are generated for each imported item.
            </p>
          </div>
        </Card>
      </div>

      {summary && (
        <Card className="space-y-3 border-emerald-200 bg-emerald-50/50 p-6">
          <div className="flex items-center gap-2">
            <CheckCircleIcon className="h-5 w-5 text-emerald-600" weight="fill" />
            <h3 className="text-base font-bold text-ink">
              Imported {summary.importedCount} product(s) from {summary.source}
            </h3>
            {Boolean(summary.skippedCount) && (
              <Badge tone="neutral">{summary.skippedCount} skipped</Badge>
            )}
          </div>
          {summary.importedTitles && summary.importedTitles.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {summary.importedTitles.map((t) => (
                <li key={t}>
                  <Badge tone="success">{t}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
