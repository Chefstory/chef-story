import { z } from 'zod';

/**
 * Validated environment. Fails fast at startup if config is missing,
 * so we never ship a build that silently points at nothing.
 */
const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(
    `Invalid environment configuration:\n${parsed.error.errors
      .map((e) => `  - ${e.path.join('.')}: ${e.message}`)
      .join('\n')}`,
  );
}

export const env = parsed.data;
