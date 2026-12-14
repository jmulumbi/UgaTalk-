import { Logo } from "@/components/brand/Logo";
import { NAV_ITEMS } from "@/lib/nav";
import { NavLink } from "./NavLink";

export function SideNav() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r-2 border-cream-deep bg-paper p-5 md:flex">
      <Logo />
      <div aria-hidden className="pattern-weave h-3 rounded-full" />
      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} href={item.href} label={item.label} icon={<item.icon aria-hidden className="size-6" />} variant="side" />
        ))}
      </nav>
    </aside>
  );
}
