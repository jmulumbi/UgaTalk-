import { NAV_ITEMS } from "@/lib/nav";
import { NavLink } from "./NavLink";

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 flex gap-1 border-t-2 border-cream-deep bg-paper px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
    >
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.href} href={item.href} label={item.label} icon={<item.icon aria-hidden className="size-5" />} variant="bottom" />
      ))}
    </nav>
  );
}
