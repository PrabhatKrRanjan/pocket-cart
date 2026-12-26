import { z } from 'zod';
import { defineForm } from '@/components/form/types';
import { COUNTRY_SELECT_OPTIONS } from '@/config/currencies';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export const loginForm = defineForm({
  id: 'login-form',
  schema: loginSchema,
  defaultValues: { email: '', password: '' },
  submitLabel: 'Sign in',
  fields: [
    {
      name: 'email',
      type: 'email',
      label: 'Email address',
      placeholder: 'you@example.com',
      autoComplete: 'email',
    },
    {
      name: 'password',
      type: 'password',
      label: 'Password',
      placeholder: 'Enter your password',
      autoComplete: 'current-password',
    },
  ],
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().optional().default(''),
  country: z.enum(['IN', 'US', 'GB', 'EU', 'AE', 'SG', 'CA', 'AU', 'JP']),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  accountType: z.enum(['CUSTOMER', 'SELLER']),
});

export const registerForm = defineForm({
  id: 'register-form',
  schema: registerSchema,
  columns: 2,
  defaultValues: {
    name: '',
    email: '',
    phone: '',
    country: 'IN',
    password: '',
    accountType: 'CUSTOMER',
  },
  submitLabel: 'Create account',
  fields: [
    { name: 'name', type: 'text', label: 'Full name', placeholder: 'Ananya Sharma', colSpan: 2 },
    { name: 'email', type: 'email', label: 'Email address', placeholder: 'ananya@example.com', colSpan: 2 },
    {
      name: 'country',
      type: 'select',
      label: 'Country & pricing currency',
      hint: 'Sets how product prices and totals are displayed across PocketCart.',
      options: COUNTRY_SELECT_OPTIONS,
    },
    { name: 'phone', type: 'text', label: 'Mobile number (optional)', placeholder: '+91 98765 43210' },
    {
      name: 'password',
      type: 'password',
      label: 'Password',
      placeholder: 'Minimum 8 characters',
      autoComplete: 'new-password',
    },
    {
      name: 'accountType',
      type: 'select',
      label: 'Account type',
      options: [
        { value: 'CUSTOMER', label: 'Shopper account' },
        { value: 'SELLER', label: 'Seller account (Portal access)' },
      ],
    },
  ],
});
