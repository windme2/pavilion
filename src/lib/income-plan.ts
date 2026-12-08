import { getProperty } from "./data";

/** Monthly goal in baht. ฿3,500 is $100, so every step is a round figure in both currencies. */
export const GOAL = { min: 3_500, max: 105_000, step: 3_500, initial: 14_000 };
/** Suggested amounts round up to ฿17,500 ($500). */
const ALLOCATION_STEP = 17_500;
export const OCCUPANCY_CHANGE = { min: -50, max: 20, step: 1, initial: 0 };
export const RENT_CHANGE = { min: -50, max: 50, step: 1, initial: 0 };

export const PLAN_MIX = [
  { id: "p6", weight: 0.4, label: ["High yield", "ผลตอบแทนสูง"] },
  { id: "p1", weight: 0.35, label: ["Prime core", "ทรัพย์ทำเลหลัก"] },
  { id: "p3", weight: 0.25, label: ["High growth", "เน้นมูลค่าเติบโต"] },
] as const;

type Allocation = { id: string; amount: number };
export type IncomePlan = {
  goal: number;
  occupancyChange: number;
  rentChange: number;
  allocations: Allocation[];
};

export function allocatePlan(goal: number) {
  const picks = PLAN_MIX.map(({ id, weight }) => ({ property: getProperty(id)!, weight }));
  const blendedYield = picks.reduce((total, { property, weight }) => total + property.yield * weight, 0);
  const capital = (goal * 12 * 100) / blendedYield;
  return picks.map(({ property, weight }) => ({
    id: property.id,
    amount: Math.max(property.minInvest, Math.ceil((capital * weight) / ALLOCATION_STEP) * ALLOCATION_STEP),
  }));
}

function readSlider(value: string | null, range: typeof GOAL) {
  if (!value || !/^-?\d+$/.test(value)) return range.initial;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= range.min && number <= range.max && (number - range.min) % range.step === 0
    ? number
    : range.initial;
}

export function readIncomePlan(params: Pick<URLSearchParams, "get">): IncomePlan {
  const goal = readSlider(params.get("goal"), GOAL);
  const raw = params.get("plan");
  const allocations: Allocation[] = [];
  if (raw && raw.length <= 100) {
    const seen = new Set<string>();
    for (const entry of raw.split(",")) {
      const [id, amountText, extra] = entry.split(":");
      const property = getProperty(id);
      const amount = Number(amountText);
      if (!property || extra !== undefined || !/^\d+$/.test(amountText ?? "") ||
        !Number.isSafeInteger(amount) || amount < property.minInvest || amount > property.price || seen.has(id)) {
        allocations.length = 0;
        break;
      }
      allocations.push({ id, amount });
      seen.add(id);
    }
  }
  return {
    goal,
    occupancyChange: readSlider(params.get("occupancy"), OCCUPANCY_CHANGE),
    rentChange: readSlider(params.get("rent"), RENT_CHANGE),
    allocations: allocations.length === PLAN_MIX.length ? allocations : allocatePlan(goal),
  };
}

export function incomePlanHref(plan: IncomePlan) {
  const query = new URLSearchParams({
    goal: String(plan.goal),
    occupancy: String(plan.occupancyChange),
    rent: String(plan.rentChange),
    plan: plan.allocations.map(({ id, amount }) => `${id}:${amount}`).join(","),
  });
  return `/planner?${query}`;
}

export function evaluatePlan({ allocations, occupancyChange, rentChange }: IncomePlan) {
  const items = allocations.map(({ id, amount }) => {
    const property = getProperty(id)!;
    const occupancy = Math.min(100, Math.max(0, property.occupancy + occupancyChange));
    const baseline = amount * property.yield / 100 / 12;
    const monthly = baseline * (occupancy / property.occupancy) * (1 + rentChange / 100);
    return { property, amount, occupancy, baseline, monthly };
  });
  return {
    items,
    capital: items.reduce((total, item) => total + item.amount, 0),
    baseline: items.reduce((total, item) => total + item.baseline, 0),
    monthly: items.reduce((total, item) => total + item.monthly, 0),
  };
}
