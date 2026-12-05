import { describe, expect, it } from "vitest";
import { evaluateSafeFormula } from "@/engine/workspace-adapter/formula-parser";

describe("evaluateSafeFormula", () => {
  it("evaluates valid arithmetic with whitelisted identifiers", () => {
    const res = evaluateSafeFormula(
      "(revenue - target) / target * 100",
      { revenue: 1200, target: 1000 },
      ["revenue", "target", "deals"]
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value).toBe(20);
      expect(res.usedIdentifiers).toEqual(["revenue", "target"]);
    }
  });

  it("handles unary minus and operator precedence", () => {
    const res = evaluateSafeFormula("-10 + 2 * (3 + 4)", {});
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value).toBe(4);
  });

  it("rejects arbitrary code execution, property access, and function calls", () => {
    expect(evaluateSafeFormula("window.alert(1)", {}).ok).toBe(false);
    expect(evaluateSafeFormula("Math.max(1, 2)", {}).ok).toBe(false);
    expect(evaluateSafeFormula("revenue; process.exit(1)", { revenue: 10 }).ok).toBe(false);
    expect(evaluateSafeFormula("(() => 1)()", {}).ok).toBe(false);
  });

  it("rejects non-whitelisted identifiers and division by zero", () => {
    const badIdent = evaluateSafeFormula("secretKey + 1", { secretKey: 42 }, ["revenue"]);
    expect(badIdent.ok).toBe(false);

    const divZero = evaluateSafeFormula("revenue / 0", { revenue: 100 }, ["revenue"]);
    expect(divZero.ok).toBe(false);
  });
});
