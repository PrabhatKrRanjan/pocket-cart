import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import { FieldRenderer } from './FieldRenderer';
import type { FormConfig, FormSchema, FormValues } from './types';

export interface RenderFormProps<TSchema extends FormSchema> {
  readonly config: FormConfig<TSchema>;
  readonly initialValues?: Partial<FormValues<TSchema>>;
  readonly onSubmit: (values: FormValues<TSchema>) => void | Promise<void>;
  readonly onCancel?: () => void;
  readonly isSubmitting?: boolean;
  readonly className?: string;
}

export function RenderForm<TSchema extends FormSchema>({
  config,
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
  className,
}: RenderFormProps<TSchema>) {
  type Values = FormValues<TSchema> & FieldValues;

  const mergedDefaults = {
    ...config.defaultValues,
    ...(initialValues ?? {}),
  } as DefaultValues<Values>;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(config.schema) as unknown as Resolver<Values>,
    defaultValues: mergedDefaults,
  });

  const currentValues = watch();

  return (
    <form
      id={config.id}
      noValidate
      onSubmit={handleSubmit((vals) => onSubmit(vals as FormValues<TSchema>))}
      className={cn('space-y-4', className)}
    >
      <div className={cn('grid gap-4', config.columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1')}>
        {config.fields.map((field) => {
          if (field.visibleWhen && !field.visibleWhen(currentValues as FormValues<TSchema>)) {
            return null;
          }
          const fieldError = errors[field.name]?.message;
          const errorText = typeof fieldError === 'string' ? fieldError : undefined;
          return (
            <div
              key={field.name}
              className={cn(config.columns === 2 && field.colSpan === 2 && 'md:col-span-2')}
            >
              <FieldRenderer
                id={`${config.id}-${field.name}`}
                field={field}
                registration={register(field.name as unknown as Path<Values>, {
                  valueAsNumber: field.type === 'number',
                })}
                error={errorText}
                disabled={isSubmitting}
              />
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        {onCancel && config.cancelLabel && (
          <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {config.cancelLabel}
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {config.submitLabel}
        </Button>
      </div>
    </form>
  );
}
