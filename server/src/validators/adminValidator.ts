import { z } from 'zod';

export const updateSettingsSchema = z
  .object({
    platformName: z.string().trim().min(1).max(120).optional(),
    maintenanceMode: z.boolean().optional(),
    defaultTheme: z.string().trim().min(1).max(60).optional(),
    supportEmail: z.string().email().optional(),
  })
  .catchall(z.union([z.string(), z.number(), z.boolean(), z.null()]));
