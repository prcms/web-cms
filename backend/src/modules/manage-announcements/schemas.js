import { z } from 'zod';

export const createAnnouncementSchema = z.object({
  category: z.enum(['NOTICE', 'DEADLINE']).default('NOTICE'),
  audienceStudents: z.boolean().default(true),
  audienceStaff: z.boolean().default(true),
  isPinned: z.boolean().default(false),
  title: z.string().trim().min(3).max(200),
  body: z.string().trim().min(5).max(5000),
  publishNow: z.boolean().default(false),
});

export const updateAnnouncementSchema = z.object({
  category: z.enum(['NOTICE', 'DEADLINE']).optional(),
  audienceStudents: z.boolean().optional(),
  audienceStaff: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  title: z.string().trim().min(3).max(200).optional(),
  body: z.string().trim().min(5).max(5000).optional(),
});
