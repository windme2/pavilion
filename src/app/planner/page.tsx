import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { YieldPlanner } from "@/components/yield-planner";

export const metadata: Metadata = {
  title: "Income planner",
  description: "Plan your monthly Bangkok rental income and stress-test occupancy or rent scenarios.",
};

export default function PlannerPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <SiteHeader active="planner" />
      <main>
        <YieldPlanner standalone />
      </main>
      <SiteFooter />
    </div>
  );
}
