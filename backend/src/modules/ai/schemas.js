import { z } from 'zod';

export const createKnowledgeDocSchema = z.object({
  title: z.string().trim().min(3).max(200),
  category: z.enum(['POLICY', 'PROCEDURE', 'FORM_GUIDE', 'FAQ', 'DEPARTMENT_GUIDE', 'OTHER']),
  departmentLabel: z.string().trim().max(120).optional().nullable(),
  description: z.string().trim().max(500).optional().nullable(),
  changeNote: z.string().trim().max(500).optional().nullable(),
});

export const approveKnowledgeVersionSchema = z.object({
  approvalReference: z
    .string()
    .trim()
    .min(3, 'Approval reference (at least 3 characters) is required.')
    .max(200),
});
