import { roundMoney, roundQty, toDecimal, type NumericInput } from "@/lib/decimal";

export interface CostingIngredientInput {
  inventoryItemId: string;
  itemName: string;
  quantity: NumericInput;
  unitCode: string;
  baseUnitCode: string;
  conversionFactor?: NumericInput;
  avgUnitCost: NumericInput;
  wastagePercent?: NumericInput;
  isPackaging?: boolean;
}

export interface RecipeCostingInput {
  yieldQty: NumericInput;
  laborCostPerBatch?: NumericInput;
  packagingCostPerBatch?: NumericInput;
  overheadCostPerBatch?: NumericInput;
  sellingPricePerUnit?: NumericInput | null;
  targetOutputQty?: NumericInput | null;
  ingredients: readonly CostingIngredientInput[];
}

export interface ScaledIngredientCostLine {
  inventoryItemId: string;
  itemName: string;
  unitCode: string;
  baseUnitCode: string;
  scaledQty: string;
  effectiveBaseQty: string;
  unitCost: string;
  lineCost: string;
  isPackaging: boolean;
}

export interface RecipeCostingResult {
  scaleFactor: string;
  scaledYieldQty: string;
  ingredientCost: string;
  packagingCost: string;
  laborCost: string;
  overheadCost: string;
  totalBatchCost: string;
  costPerUnit: string;
  sellingPricePerUnit: string | null;
  grossProfitPerUnit: string | null;
  grossMarginPercent: string | null;
  contributionMarginPerUnit: string | null;
  lines: ScaledIngredientCostLine[];
}

/**
 * Decimal-safe recipe costing & scaling calculator.
 * Example: yieldQty = 9 brownies, targetOutputQty = 36 brownies => scaleFactor = 4.0000
 */
export function calculateRecipeCosting(
  input: RecipeCostingInput
): RecipeCostingResult {
  const baseYield = roundQty(input.yieldQty);
  if (baseYield.lessThanOrEqualTo(0)) {
    throw new Error("Recipe yield quantity must be greater than zero.");
  }

  const targetYield =
    input.targetOutputQty != null && toDecimal(input.targetOutputQty).greaterThan(0)
      ? roundQty(input.targetOutputQty)
      : baseYield;

  const scaleFactor = roundQty(targetYield.dividedBy(baseYield));

  let ingredientTotal = toDecimal(0);
  let packagingFromLines = toDecimal(0);
  const lines: ScaledIngredientCostLine[] = [];

  for (const ing of input.ingredients) {
    const qty = toDecimal(ing.quantity);
    const conv = toDecimal(ing.conversionFactor ?? 1);
    const wastagePct = toDecimal(ing.wastagePercent ?? 0);
    const unitCost = toDecimal(ing.avgUnitCost);

    const scaledQty = roundQty(qty.times(scaleFactor));
    const wastageMultiplier = toDecimal(1).plus(wastagePct.dividedBy(100));
    const effectiveBaseQty = roundQty(scaledQty.times(conv).times(wastageMultiplier));
    const lineCost = roundMoney(effectiveBaseQty.times(unitCost));

    if (ing.isPackaging) {
      packagingFromLines = packagingFromLines.plus(lineCost);
    } else {
      ingredientTotal = ingredientTotal.plus(lineCost);
    }

    lines.push({
      inventoryItemId: ing.inventoryItemId,
      itemName: ing.itemName,
      unitCode: ing.unitCode,
      baseUnitCode: ing.baseUnitCode,
      scaledQty: scaledQty.toFixed(4),
      effectiveBaseQty: effectiveBaseQty.toFixed(4),
      unitCost: roundQty(unitCost).toFixed(4),
      lineCost: lineCost.toFixed(2),
      isPackaging: Boolean(ing.isPackaging),
    });
  }

  const laborCost = roundMoney(toDecimal(input.laborCostPerBatch ?? 0).times(scaleFactor));
  const extraPackaging = roundMoney(toDecimal(input.packagingCostPerBatch ?? 0).times(scaleFactor));
  const packagingCost = roundMoney(packagingFromLines.plus(extraPackaging));
  const overheadCost = roundMoney(toDecimal(input.overheadCostPerBatch ?? 0).times(scaleFactor));
  const ingredientCost = roundMoney(ingredientTotal);

  const totalBatchCost = roundMoney(
    ingredientCost.plus(packagingCost).plus(laborCost).plus(overheadCost)
  );
  const costPerUnit = roundQty(totalBatchCost.dividedBy(targetYield));

  // Variable cost = ingredient + packaging (for contribution margin)
  const variableCostPerUnit = roundQty(
    ingredientCost.plus(packagingCost).dividedBy(targetYield)
  );

  let sellingPricePerUnit: string | null = null;
  let grossProfitPerUnit: string | null = null;
  let grossMarginPercent: string | null = null;
  let contributionMarginPerUnit: string | null = null;

  if (input.sellingPricePerUnit != null) {
    const sp = roundMoney(input.sellingPricePerUnit);
    sellingPricePerUnit = sp.toFixed(2);
    const gp = roundMoney(sp.minus(costPerUnit));
    grossProfitPerUnit = gp.toFixed(2);
    contributionMarginPerUnit = roundMoney(sp.minus(variableCostPerUnit)).toFixed(2);
    grossMarginPercent = sp.greaterThan(0)
      ? roundMoney(gp.dividedBy(sp).times(100)).toFixed(2)
      : "0.00";
  }

  return {
    scaleFactor: scaleFactor.toFixed(4),
    scaledYieldQty: targetYield.toFixed(4),
    ingredientCost: ingredientCost.toFixed(2),
    packagingCost: packagingCost.toFixed(2),
    laborCost: laborCost.toFixed(2),
    overheadCost: overheadCost.toFixed(2),
    totalBatchCost: totalBatchCost.toFixed(2),
    costPerUnit: costPerUnit.toFixed(4),
    sellingPricePerUnit,
    grossProfitPerUnit,
    grossMarginPercent,
    contributionMarginPerUnit,
    lines,
  };
}
