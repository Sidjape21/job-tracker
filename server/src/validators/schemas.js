const { z } = require('zod');
const { STATUSES } = require('../utils/stats');

// Forms send '' for empty fields; treat that as "no value".
const emptyToNull = (v) => (v === '' ? null : v);
const followUpDate = z.preprocess(emptyToNull, z.coerce.date().nullable()).optional();
const appliedDate = z
  .preprocess((v) => (v === '' || v === null ? undefined : v), z.coerce.date())
  .optional();
const optionalText = (max) => z.string().trim().max(max).optional();

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const applicationFields = {
  company: z.string().trim().min(1, 'Company is required').max(100),
  role: z.string().trim().min(1, 'Role is required').max(100),
  location: optionalText(100),
  jobUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === '' || /^https?:\/\//i.test(v), 'Job link must start with http:// or https://')
    .optional(),
  status: z.enum(STATUSES, { errorMap: () => ({ message: `Status must be one of: ${STATUSES.join(', ')}` }) }),
  appliedDate,
  followUpDate,
  notes: optionalText(2000),
};

const createApplicationSchema = z
  .object({ ...applicationFields, status: applicationFields.status.default('applied') })
  .strict();

// For updates every field is optional, but at least one must be present.
const updateApplicationSchema = z
  .object(applicationFields)
  .partial()
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, 'Send at least one field to update');

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES).optional(),
  sort: z.enum(['-updatedAt', '-appliedDate', 'appliedDate', 'company']).default('-updatedAt'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

module.exports = {
  registerSchema,
  loginSchema,
  createApplicationSchema,
  updateApplicationSchema,
  listQuerySchema,
};
