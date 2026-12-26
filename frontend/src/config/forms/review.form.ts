import { z } from 'zod';
import { defineForm } from '@/components/form/types';

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(2, 'Add a short headline.'),
  comment: z.string().trim().min(8, 'Share at least 8 characters of feedback.'),
});

export const reviewForm = defineForm({
  id: 'review-form',
  schema: reviewSchema,
  defaultValues: { rating: 5, title: '', comment: '' },
  submitLabel: 'Post review',
  cancelLabel: 'Cancel',
  fields: [
    {
      name: 'rating',
      type: 'select',
      label: 'Your rating',
      options: [
        { value: '5', label: '5 stars — Exceptional' },
        { value: '4', label: '4 stars — Very good' },
        { value: '3', label: '3 stars — Decent' },
        { value: '2', label: '2 stars — Below expectations' },
        { value: '1', label: '1 star — Disappointed' },
      ],
    },
    { name: 'title', type: 'text', label: 'Review title', placeholder: 'Summarize your experience' },
    {
      name: 'comment',
      type: 'textarea',
      label: 'Detailed review',
      placeholder: 'How is the build quality, fit, delivery, and packaging?',
      rows: 4,
    },
  ],
});
