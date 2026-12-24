export interface CustomerRow {
  id: string;
  customerCode: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  birthday: string | null;
  anniversary: string | null;
  source: string;
  preferences: string;
  dietaryNotes: string;
  marketingConsent: boolean;
  gstin: string | null;
  stateCode: string;
  loyaltyPoints: string;
  isActive: boolean;
  orderCount: number;
  totalSpent: string;
  lastOrderDate: string | null;
  createdAt: string;
}

export interface CustomerAddressRow {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  stateCode: string;
  pincode: string;
  isDefault: boolean;
}

export interface CustomerNoteRow {
  id: string;
  note: string;
  createdAt: string;
}

export interface LoyaltyTransactionRow {
  id: string;
  customerId: string;
  customerName: string;
  txType: string;
  points: string;
  balanceAfter: string;
  reason: string;
  createdAt: string;
}

export interface CustomerFeedbackRow {
  id: string;
  customerId: string | null;
  customerName: string;
  orderId: string | null;
  rating: number;
  comment: string;
  channel: string;
  resolved: boolean;
  createdAt: string;
}
