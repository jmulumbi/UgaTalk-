"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface NavLinkProps {
  href: string;
  label: string;
  /** A rendered icon element (not a component), so this can be fed from a server component. */
  icon: ReactNode;
  variant: "side" | "bottom";
}

export function NavLink({ href, label, icon, variant }: NavLinkProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "transition",
        variant === "side"
          ? "flex items-center gap-3 rounded-2xl px-4 py-3 font-display text-lg font-bold"
          : "flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-xs font-bold",
        active ? "bg-forest text-cream" : "text-ink-soft hover:bg-cream-deep hover:text-forest",
      )}
    >
      {icon}
      {label}
    </Link>
  );
}
