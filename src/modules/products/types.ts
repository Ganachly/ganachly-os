export interface ProductCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductRow {
  id: string;
  categoryId: string | null;
  categoryName: string;
  name: string;
  sku: string;
  description: string;
  sellingPrice: string;
  costPrice: string;
  gstRatePercent: string;
  taxInclusive: boolean;
  hsnSacCode: string | null;
  unit: string;
  isAvailable: boolean;
  isEggless: boolean;
  isCustomizable: boolean;
  isSeasonal: boolean;
  isBundle: boolean;
  prepTimeMinutes: number;
  status: "active" | "draft" | "seasonal" | "discontinued";
  createdAt: string;
}

export interface ProductVariantRow {
  id: string;
  productId: string;
  name: string;
  sku: string;
  priceOverride: string | null;
  costOverride: string | null;
  weightGrams: string | null;
  isAvailable: boolean;
  sortOrder: number;
}

export interface ProductAddonRow {
  id: string;
  productId: string;
  name: string;
  price: string;
  isAvailable: boolean;
}

export interface ProductBundleItemRow {
  id: string;
  bundleProductId: string;
  componentProductId: string;
  componentName: string;
  componentSku: string;
  quantity: string;
}

export interface ProductPriceHistoryRow {
  id: string;
  productId: string;
  oldPrice: string | null;
  newPrice: string;
  gstRatePercent: string | null;
  reason: string;
  createdAt: string;
}

export interface ProductDetailData {
  product: ProductRow;
  variants: ProductVariantRow[];
  addons: ProductAddonRow[];
  bundleItems: ProductBundleItemRow[];
  priceHistory: ProductPriceHistoryRow[];
}
