"use client";

import {
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  CakeSlice,
  CalendarDays,
  ChefHat,
  FileText,
  IndianRupee,
  LayoutDashboard,
  Megaphone,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  UserCog,
  Users,
  Wrench,
  type LucideProps,
} from "lucide-react";
import type { NavIconName } from "@/config/navigation";

const ICON_MAP: Record<NavIconName, React.ComponentType<LucideProps>> = {
  "layout-dashboard": LayoutDashboard,
  "shopping-bag": ShoppingBag,
  store: Store,
  "cake-slice": CakeSlice,
  users: Users,
  boxes: Boxes,
  "book-open": BookOpen,
  "chef-hat": ChefHat,
  truck: Truck,
  "indian-rupee": IndianRupee,
  receipt: Receipt,
  "calendar-days": CalendarDays,
  "user-cog": UserCog,
  wrench: Wrench,
  megaphone: Megaphone,
  "bar-chart-3": BarChart3,
  sparkles: Sparkles,
  "file-text": FileText,
  bell: Bell,
  settings: Settings,
  "shield-check": ShieldCheck,
};

export function NavIcon({
  name,
  className,
}: {
  name: NavIconName;
  className?: string;
}) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} />;
}
