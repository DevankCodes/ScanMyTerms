"use client";
import Link from "next/link";
import { Shield } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const path = usePathname();
  const nav = [
    { href: "/", label: "Analyze" },
    { href: "/dashboard", label: "Dashboard" },
  ];
  return (
    <header className="sticky top-0 z-50 glass-strong">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent">
            <Shield className="h-4 w-4 text-white" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            Scan My Terms
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm transition-colors",
                path === n.href ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
