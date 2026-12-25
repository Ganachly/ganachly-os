import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  roleId: z.string().uuid("Select a valid role."),
  locationId: z.string().uuid().optional().or(z.literal("")),
  mode: z.enum(["create_now", "invite_only"]).default("create_now"),
  temporaryPassword: z
    .string()
    .optional()
    .refine(
      (val) => !val || val.length >= 10,
      "Temporary password must be at least 10 characters."
    ),
});

export const updateUserStatusSchema = z.object({
  userId: z.string().uuid(),
  isActive: z.boolean(),
});

export const updateUserRolesSchema = z.object({
  userId: z.string().uuid(),
  roleIds: z.array(z.string().uuid()).min(1, "Assign at least one role."),
});

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, "Role name is required.").max(60),
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9_]+$/, "Use lowercase letters, numbers, and underscores only."),
  description: z.string().trim().max(240).optional().default(""),
});

export const updateRolePermissionsSchema = z.object({
  roleId: z.string().uuid(),
  permissionIds: z.array(z.string().uuid()),
});

export const updateBusinessSettingsSchema = z.object({
  name: z.string().trim().min(2).max(120),
  legalName: z.string().trim().min(2).max(160),
  gstin: z
    .string()
    .trim()
    .max(15)
    .optional()
    .default(""),
  fssaiNumber: z.string().trim().max(20).optional().default(""),
  stateCode: z.string().trim().length(2),
  allowNegativeStock: z.boolean(),
  invoicePrefix: z.string().trim().min(1).max(10),
  orderPrefix: z.string().trim().min(1).max(10),
  poPrefix: z.string().trim().min(1).max(10),
  grnPrefix: z.string().trim().min(1).max(10),
});

export const updateSecurityPolicySchema = z.object({
  sessionTimeoutMinutes: z.coerce.number().int().min(15).max(10080),
  requireMfaForAdmins: z.boolean(),
});

export const toggleFeatureFlagSchema = z.object({
  flagKey: z.string().trim().min(2).max(60),
  isEnabled: z.boolean(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateBusinessSettingsInput = z.infer<typeof updateBusinessSettingsSchema>;
export type UpdateSecurityPolicyInput = z.infer<typeof updateSecurityPolicySchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type ToggleFeatureFlagInput = z.infer<typeof toggleFeatureFlagSchema>;
