import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ModuleErrorBoundary, WidgetErrorBoundary } from "../ModuleErrorBoundary";

function BrokenWidget(): never {
  throw new Error("Simulated widget failure");
}

describe("Failure isolation boundaries", () => {
  it("isolates a crashing WidgetErrorBoundary without breaking sibling widgets", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <div>
        <WidgetErrorBoundary title="Inventory Alerts">
          <BrokenWidget />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary title="Today Sales">
          <div>Sales KPI healthy</div>
        </WidgetErrorBoundary>
      </div>
    );

    expect(screen.getByText("Inventory Alerts")).toBeInTheDocument();
    expect(
      screen.getByText(/This widget could not load/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Sales KPI healthy")).toBeInTheDocument();

    spy.mockRestore();
  });

  it("renders ModuleErrorBoundary with digest and calls reset on retry", () => {
    const reset = vi.fn();
    const err = Object.assign(new Error("Boom"), { digest: "DIGEST-123" });

    render(
      <ModuleErrorBoundary
        moduleName="Reports"
        error={err}
        reset={reset}
      />
    );

    expect(screen.getByText("Reports could not load")).toBeInTheDocument();
    expect(screen.getByText("Reference ID: DIGEST-123")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
