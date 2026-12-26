import type { z } from 'zod';
import type { SelectOption } from '@/components/ui/Select';

export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'textarea'
  | 'select'
  | 'checkbox';

export interface FieldBase {
  readonly name: string;
  readonly type: FieldType;
  readonly label: string;
  readonly placeholder?: string;
  readonly hint?: string;
  readonly autoComplete?: string;
  readonly options?: readonly SelectOption[];
  readonly rows?: number;
  readonly step?: string;
  readonly colSpan?: 1 | 2;
}

export interface FieldConfig<TValues> extends Omit<FieldBase, 'name'> {
  readonly name: Extract<keyof TValues, string>;
  readonly visibleWhen?: (values: TValues) => boolean;
}

export type FormSchema = z.ZodObject<z.ZodRawShape>;
export type FormValues<TSchema extends FormSchema> = z.infer<TSchema>;

export interface FormConfig<TSchema extends FormSchema> {
  readonly id: string;
  readonly schema: TSchema;
  readonly defaultValues: FormValues<TSchema>;
  readonly fields: readonly FieldConfig<FormValues<TSchema>>[];
  readonly submitLabel: string;
  readonly cancelLabel?: string;
  readonly columns?: 1 | 2;
}

export function defineForm<TSchema extends FormSchema>(
  config: FormConfig<TSchema>,
): FormConfig<TSchema> {
  return config;
}
