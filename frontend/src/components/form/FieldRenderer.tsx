import type { ReactElement } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import type { FieldBase, FieldType } from './types';

interface RenderProps {
  readonly id: string;
  readonly field: FieldBase;
  readonly registration: UseFormRegisterReturn;
  readonly error?: string;
  readonly disabled?: boolean;
}

const REGISTRY: Record<FieldType, (props: RenderProps) => ReactElement> = {
  text: ({ id, field, registration, error, disabled }) => (
    <Input
      id={id}
      type="text"
      label={field.label}
      placeholder={field.placeholder}
      hint={field.hint}
      autoComplete={field.autoComplete}
      error={error}
      disabled={disabled}
      {...registration}
    />
  ),
  email: ({ id, field, registration, error, disabled }) => (
    <Input
      id={id}
      type="email"
      label={field.label}
      placeholder={field.placeholder}
      hint={field.hint}
      autoComplete={field.autoComplete}
      error={error}
      disabled={disabled}
      {...registration}
    />
  ),
  password: ({ id, field, registration, error, disabled }) => (
    <Input
      id={id}
      type="password"
      label={field.label}
      placeholder={field.placeholder}
      hint={field.hint}
      autoComplete={field.autoComplete}
      error={error}
      disabled={disabled}
      {...registration}
    />
  ),
  number: ({ id, field, registration, error, disabled }) => (
    <Input
      id={id}
      type="number"
      step={field.step ?? 'any'}
      label={field.label}
      placeholder={field.placeholder}
      hint={field.hint}
      error={error}
      disabled={disabled}
      {...registration}
    />
  ),
  textarea: ({ id, field, registration, error, disabled }) => (
    <Textarea
      id={id}
      label={field.label}
      placeholder={field.placeholder}
      hint={field.hint}
      rows={field.rows ?? 3}
      error={error}
      disabled={disabled}
      {...registration}
    />
  ),
  select: ({ id, field, registration, error, disabled }) => (
    <Select
      id={id}
      label={field.label}
      options={field.options ?? []}
      placeholder={field.placeholder}
      hint={field.hint}
      error={error}
      disabled={disabled}
      {...registration}
    />
  ),
  checkbox: ({ id, field, registration, error, disabled }) => (
    <Checkbox
      id={id}
      label={field.label}
      hint={field.hint}
      error={error}
      disabled={disabled}
      {...registration}
    />
  ),
};

export function FieldRenderer(props: RenderProps): ReactElement {
  const Renderer = REGISTRY[props.field.type];
  return <Renderer {...props} />;
}
