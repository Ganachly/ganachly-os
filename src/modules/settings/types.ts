export interface StaffMemberRow {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roles: { id: string; code: string; name: string }[];
}

export interface InvitationRow {
  id: string;
  email: string;
  fullName: string;
  status: string;
  roleId: string;
  roleName: string;
  expiresAt: string;
  createdAt: string;
}

export interface RoleSummaryRow {
  id: string;
  code: string;
  name: string;
  description: string;
  isSystem: boolean;
  isActive: boolean;
  permissionIds: string[];
}

export interface PermissionCatalogRow {
  id: string;
  code: string;
  module: string;
  action: string;
  description: string;
  isSensitive: boolean;
}

export interface BusinessSettingsData {
  businessId: string;
  name: string;
  legalName: string;
  businessStructure: string;
  gstin: string;
  fssaiNumber: string;
  city: string;
  state: string;
  stateCode: string;
  currency: string;
  timezone: string;
  allowNegativeStock: boolean;
  invoicePrefix: string;
  orderPrefix: string;
  poPrefix: string;
  grnPrefix: string;
  sessionTimeoutMinutes: number;
  requireMfaForAdmins: boolean;
}

export interface FeatureFlagRow {
  id: string;
  flagKey: string;
  isEnabled: boolean;
  description: string;
  updatedAt: string;
}
