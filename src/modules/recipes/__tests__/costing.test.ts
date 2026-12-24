import { describe, expect, it } from "vitest";
import { calculateRecipeCosting } from "../costing";

describe("Recipe costing & scaling calculator", () => {
  it("scales a 9-brownie recipe cleanly to 36 brownies (4×)", () => {
    const result = calculateRecipeCosting({
      yieldQty: 9,
      targetOutputQty: 36,
      laborCostPerBatch: "90",
      packagingCostPerBatch: "45",
      overheadCostPerBatch: "45",
      sellingPricePerUnit: "120",
      ingredients: [
        {
          inventoryItemId: "choc",
          itemName: "Dark Couverture",
          quantity: "200",
          unitCode: "g",
          baseUnitCode: "g",
          conversionFactor: "1",
          avgUnitCost: "0.90",
        },
        {
          inventoryItemId: "butter",
          itemName: "Unsalted Butter",
          quantity: "0.15",
          unitCode: "kg",
          baseUnitCode: "g",
          conversionFactor: "1000",
          avgUnitCost: "0.60",
        },
      ],
    });

    expect(result.scaleFactor).toBe("4.0000");
    expect(result.scaledYieldQty).toBe("36.0000");
    // Chocolate: 800g * 0.90 = 720.00; Butter: 600g * 0.60 = 360.00 => 1080.00
    expect(result.ingredientCost).toBe("1080.00");
    expect(result.laborCost).toBe("360.00");
    expect(result.packagingCost).toBe("180.00");
    expect(result.overheadCost).toBe("180.00");
    // Total: 1080 + 360 + 180 + 180 = 1800.00 / 36 = 50.0000
    expect(result.totalBatchCost).toBe("1800.00");
    expect(result.costPerUnit).toBe("50.0000");
    expect(result.grossProfitPerUnit).toBe("70.00");
    expect(result.grossMarginPercent).toBe("58.33");
    // Variable cost per unit = (1080 + 180) / 36 = 35.00 => CM = 85.00
    expect(result.contributionMarginPerUnit).toBe("85.00");
  });

  it("applies wastage percentage and packaging line classification", () => {
    const result = calculateRecipeCosting({
      yieldQty: 10,
      ingredients: [
        {
          inventoryItemId: "flour",
          itemName: "Maida",
          quantity: "1000",
          unitCode: "g",
          baseUnitCode: "g",
          avgUnitCost: "0.05",
          wastagePercent: "10",
        },
        {
          inventoryItemId: "box",
          itemName: "Brownie Box",
          quantity: "10",
          unitCode: "pcs",
          baseUnitCode: "pcs",
          avgUnitCost: "12.00",
          isPackaging: true,
        },
      ],
    });

    // Flour: 1000 * 1.10 = 1100g * 0.05 = 55.00
    expect(result.ingredientCost).toBe("55.00");
    expect(result.packagingCost).toBe("120.00");
    expect(result.totalBatchCost).toBe("175.00");
    expect(result.costPerUnit).toBe("17.5000");
  });
});
