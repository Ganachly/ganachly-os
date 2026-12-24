export interface AuditLogRow {
  id: string;
  actorEmail: string | null;
  module: string;
  action: string;
  entityType: string | null;
  entityId: string | null;
  severity: string;
  requestId: string | null;
  beforeData: unknown;
  afterData: unknown;
  metadata: unknown;
  createdAt: string;
}

export interface AuditLogQuery {
  module?: string;
  severity?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}
