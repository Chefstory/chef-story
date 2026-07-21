import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password is too short'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
