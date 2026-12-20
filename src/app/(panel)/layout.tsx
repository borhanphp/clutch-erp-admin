"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, LogOut, Plus } from "lucide-react";
import { SessionProvider, useSession } from "@/components/session";
import { LogoMark } from "@/components/logo";
import { Avatar, cn } from "@/components/ui";

const NAV = [
  { href: "/organizations", label: "Organizations", icon: Building2, exact: true },
  { href: "/organizations/new", label: "Register organization", icon: Plus, exact: true },
];

export default function PanelLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionProvider>
      <Shell>{children}</Shell>
    </SessionProvider>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { admin, signOut } = useSession();
  const isActive = (href: string) => pathname === href || (href === "/organizations" && /^\/organizations\/\d+/.test(pathname));

  return (
    <div className="min-h-screen lg:flex">
      <aside className="flex flex-col bg-sidebar text-stone-300 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 lg:pt-6">
          <LogoMark />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold tracking-tight text-white">Clutch Platform</p>
            <p className="text-[11px] font-medium tracking-wide text-stone-400 uppercase">Admin panel</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:pb-0">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                isActive(href) ? "bg-white/[0.08] text-white" : "text-stone-400 hover:bg-white/[0.05] hover:text-white",
              )}
            >
              <Icon className={cn("h-[18px] w-[18px]", isActive(href) && "text-sidebar-accent")} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-white/[0.07] p-3 lg:block">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <Avatar name={admin.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{admin.name}</p>
              <p className="truncate text-xs text-stone-400">{admin.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-2 text-stone-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex justify-end lg:hidden">
            <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
