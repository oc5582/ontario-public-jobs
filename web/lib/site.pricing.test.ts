import assert from "node:assert/strict";
import test from "node:test";
import { cheapestPricingPlan, pricingBilled, pricingPlans } from "./site";

function perMonthValue(perMonth: string): number {
  const match = /^\$(\d+\.\d{2})$/.exec(perMonth);
  if (!match) throw new Error(`Unexpected per-month price ${perMonth}`);
  return Number(match[1]);
}

test("membership card uses the cheapest per-month plan shown on /pricing", () => {
  const plans = pricingPlans();
  const lowestPerMonth = plans.reduce((best, plan) =>
    perMonthValue(plan.perMonth) < perMonthValue(best.perMonth) ? plan : best,
  );
  const smallestCharge = plans.reduce((best, plan) => (plan.amount < best.amount ? plan : best));
  const chosen = cheapestPricingPlan();

  assert.equal(chosen.id, lowestPerMonth.id);
  assert.equal(chosen.id, "year");
  assert.equal(chosen.perMonth, "$4.92");
  assert.equal(chosen.price, "CA$59");
  assert.equal(pricingBilled(chosen.id).text, "CA$59 renews yearly");
  assert.notEqual(chosen.id, smallestCharge.id);
  assert.equal(smallestCharge.id, "month");
});
