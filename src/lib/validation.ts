import { z } from 'zod';

/**
 * Allows empty strings, safe root-relative paths (e.g. /images/foo.png, /cv/file.pdf),
 * and http(s) URLs. Blocks javascript:, data:, vbscript:, and protocol-relative // URLs.
 */
export function isSafeUrl(value: string | undefined | null): boolean {
  if (!value || value.trim() === '') return true;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !/[\r\n\0]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeHref(value: string | undefined | null): string {
  if (!value || !isSafeUrl(value)) return '#';
  const trimmed = value.trim();
  return trimmed === '' ? '#' : trimmed;
}

const optionalSafeUrl = z
  .string()
  .max(1000)
  .optional()
  .default('')
  .refine((val) => isSafeUrl(val), { message: 'URL must use https://, http://, or a relative /path' });

export const projectSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().min(1, 'Description is required').max(5000),
  platform: z.enum(['Website', 'Mobile', 'Desktop']).default('Website'),
  tech: z.string().max(500).optional().default(''),
  sector: z.string().trim().min(1, 'Sector is required').max(100),
  country: z.string().trim().min(1, 'Country is required').max(100),
  demo_url: optionalSafeUrl,
  image: optionalSafeUrl,
});

export const clientSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  name: z.string().trim().min(1, 'Name is required').max(150),
  country: z.string().trim().min(1, 'Country is required').max(100),
  category: z.string().trim().min(1, 'Category is required').max(100),
  description: z.string().max(2000).optional().default(''),
  logo: optionalSafeUrl,
});

export const experienceSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  role: z.string().trim().min(1, 'Role is required').max(200),
  company: z.string().trim().min(1, 'Company is required').max(200),
  location: z.string().max(150).optional().default(''),
  start_month: z.string().trim().min(1, 'Start month is required').max(20),
  start_year: z.string().trim().min(4, 'Start year is required').max(10),
  end_month: z.string().max(20).optional().default(''),
  end_year: z.string().max(10).optional().default(''),
  is_present: z.boolean().default(false),
  description: z.string().trim().min(1, 'Description is required').max(5000),
  tags: z.string().max(500).optional().default(''),
});

export const skillSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  category: z.string().trim().min(1, 'Category is required').max(150),
  description: z.string().max(1000).optional().default(''),
  items: z.string().trim().min(1, 'Items are required').max(2000),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export const blogSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  title: z.string().trim().min(1, 'Title is required').max(250),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  category: z.string().trim().min(1, 'Category is required').max(100),
  excerpt: z.string().max(2000).optional().default(''),
  url: optionalSafeUrl,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(150),
  email: z.string().trim().email('Please enter a valid email').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
});

export const messagePatchSchema = z.object({
  is_read: z.boolean(),
});

export const ALLOWED_PROFILE_KEYS = [
  'name',
  'roles',
  'email',
  'location',
  'availability',
  'linkedin',
  'github',
  'researchgate',
  'cvCreative',
  'cvAts',
  'heroPurpleUrl',
  'charLimeUrl',
  'charNovaUrl',
  'charPixelUrl',
  'bioEn',
  'bioId',
] as const;

export const URL_PROFILE_KEYS = new Set<string>([
  'linkedin',
  'github',
  'researchgate',
  'cvCreative',
  'cvAts',
  'heroPurpleUrl',
  'charLimeUrl',
  'charNovaUrl',
  'charPixelUrl',
]);

export const profileUpdateSchema = z.record(z.string(), z.string().max(5000));
