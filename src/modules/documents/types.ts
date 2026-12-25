export type DocumentCategory =
  | "sales_invoice"
  | "purchase_invoice"
  | "gst"
  | "supplier"
  | "fssai"
  | "business_registration"
  | "equipment_warranty"
  | "employee"
  | "event"
  | "other";

export interface DocumentRow {
  id: string;
  documentCategory: DocumentCategory;
  title: string;
  description: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  isRestricted: boolean;
  expiryDate: string | null;
  createdAt: string;
}

export const DOCUMENT_CATEGORIES: { value: DocumentCategory; label: string }[] = [
  { value: "fssai", label: "FSSAI" },
  { value: "business_registration", label: "Business Reg." },
  { value: "gst", label: "GST Docs" },
  { value: "sales_invoice", label: "Sales Invoices" },
  { value: "purchase_invoice", label: "Purchase Invoices" },
  { value: "supplier", label: "Supplier Docs" },
  { value: "equipment_warranty", label: "Equipment Warranty" },
  { value: "employee", label: "Employee (Restricted)" },
  { value: "event", label: "Event Docs" },
  { value: "other", label: "Other" },
];
