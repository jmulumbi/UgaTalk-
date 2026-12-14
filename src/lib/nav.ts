import { Home, Map, MessageCircle, User, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/path", label: "Learn", icon: Map },
  { href: "/tutor", label: "Tutor", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: User },
];
