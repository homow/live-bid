import DashboardHero from "@/feature/Dashboard/components/DashboardHero";
import DashboardStats from "@/feature/Dashboard/components/DashboardStats";
import LiveAuctions from "@/feature/Dashboard/components/LiveAuctions";
import RecentActivity from "@/feature/Dashboard/components/RecentActivity";

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <DashboardHero />

      <DashboardStats />

      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[1.5fr_1fr]">
        <LiveAuctions />
        <RecentActivity />
      </div>
    </div>
  );
}
