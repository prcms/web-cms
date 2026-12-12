import { z } from 'zod';

export const createCollegeSchema = z.object({
  code: z.string().trim().min(2).max(20),
  name: z.string().trim().min(3).max(160),
  campus: z.string().trim().min(2).max(60),
});

export const updateCollegeSchema = z.object({
  name: z.string().trim().min(3).max(160).optional(),
  campus: z.string().trim().min(2).max(60).optional(),
});

export const createCollegeAdminSchema = z.object({
  email: z.string().trim().email().max(160),
  fullName: z.string().trim().min(2).max(160),
  validUntil: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
});

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(160),
});

export const createProgramSchema = z.object({
  departmentId: z.number().int().positive().optional().nullable(),
  name: z.string().trim().min(2).max(160),
  level: z.enum(['UNDERGRADUATE', 'GRADUATE']),
  modality: z.enum(['REGULAR', 'EVENING']),
  track: z.string().trim().max(80).optional().nullable(),
});

export const createStaffUserSchema = z.object({
  email: z.string().trim().email().max(160),
  fullName: z.string().trim().min(2).max(160),
});

export const assignRoleSchema = z.object({
  userId: z.number().int().positive(),
  roleId: z.number().int().positive(),
  scopeType: z.enum(['GLOBAL', 'COLLEGE', 'OFFICE', 'CROSS_COLLEGE']),
  collegeId: z.number().int().positive().optional().nullable(),
  officeId: z.number().int().positive().optional().nullable(),
  validUntil: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
});

export const setDisplayTitleSchema = z.object({
  title: z.string().trim().min(2).max(160),
});

export const updateWorkflowDraftSchema = z.object({
  changeNote: z.string().trim().max(500).optional().nullable(),
  stages: z
    .array(
      z.object({
        sequenceNo: z.number().int().min(1),
        officeTypeId: z.number().int().positive(),
        responsibleRoleId: z.number().int().positive(),
        conditionType: z.enum(['ALWAYS', 'STUDENT_FLAG']).default('ALWAYS'),
        conditionField: z.string().max(40).optional().nullable(),
        conditionValue: z.string().max(10).optional().nullable(),
        isMandatory: z.boolean().default(true),
        isLockedLast: z.boolean().default(false),
        titleEn: z.string().max(160).optional().nullable(),
        studentHintEn: z.string().max(255).optional().nullable(),
      })
    )
    .min(1),
});

export const createCrossCollegeScopeSchema = z.object({
  officeId: z.number().int().positive(),
  formTypeId: z.number().int().positive(),
  officeTypeId: z.number().int().positive(),
  appliesTo: z.enum(['ALL_COLLEGES', 'CAMPUS']),
  campus: z.string().trim().max(60).optional().nullable(),
});

export const updatePlatformSettingsSchema = z.object({
  activeYear: z.number().int().min(2020).max(2100).optional(),
  activeSemesterLabel: z.string().trim().min(2).max(60).optional(),
  withdrawalDeadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  reminderAfterDays: z.number().int().min(1).max(30).optional(),
  overdueAfterDays: z.number().int().min(2).max(60).optional(),
  emailRetryLimit: z.number().int().min(1).max(10).optional(),
  lostIdFeeAmount: z.number().positive().max(100000).optional(),
  lostIdPaymentAccount: z.string().trim().min(3).max(160).optional(),
  chatbotEnabled: z.boolean().optional(),
  chatbotPerStudentPerMinute: z.number().int().min(1).max(60).optional(),
  chatbotPerStudentPerDay: z.number().int().min(1).max(500).optional(),
  chatbotRetentionDays: z.number().int().min(7).max(3650).optional(),
});
