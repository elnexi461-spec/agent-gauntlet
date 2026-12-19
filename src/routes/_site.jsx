import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import SiteNav from "@/components/gauntlet/SiteNav";
import SiteFooter from "@/components/gauntlet/SiteFooter";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen flex-col overflow-hidden rounded-b-[40px] bg-card">
        <SiteNav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-16 sm:px-8">
          <div key={pathname} className="animate-page">
            <Outlet />
          </div>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}