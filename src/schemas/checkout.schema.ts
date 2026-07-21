import { z } from 'zod';
import { isValidIndianMobile, normalizeMobile } from '@/utils/phone';

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name').max(60, 'Name is too long'),
  customerMobile: z
    .string()
    .trim()
    .refine(isValidIndianMobile, 'Enter a valid 10-digit mobile number')
    .transform(normalizeMobile),
});

export type CheckoutFormValues = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;
