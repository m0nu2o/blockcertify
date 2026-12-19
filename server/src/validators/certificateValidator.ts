import { z } from 'zod';

export const issueSchema = z.object({
  studentName: z.string().min(1, 'Student name is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  email: z.string().email('Invalid email address'),
  degree: z.string().min(1, 'Degree / Grade is required'),
  course: z.string().min(1, 'Course is required'),
  department: z.string().min(1, 'Department is required'),
  institutionId: z.string().optional().default(''),
  institutionName: z.string().optional().default(''),
  graduationYear: z.coerce.number(),
  issueDate: z.string(),
  expiryDate: z.string().optional().or(z.literal('')),
});

export const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional().default(''),
  status: z.string().optional().default(''),
});

export const updateCertificateSchema = z
  .object({
    degree: z.string().min(2).optional(),
    course: z.string().min(2).optional(),
    department: z.string().min(2).optional(),
    graduationYear: z.coerce.number().int().positive().optional(),
    expiryDate: z
      .string()
      .trim()
      .refine((value) => !Number.isNaN(Date.parse(value)), 'Invalid expiryDate')
      .optional(),
    tags: z.array(z.string().trim().min(1)).max(20).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one updatable field is required');
