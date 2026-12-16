import type { LucideIcon } from "lucide-react";
import {
  Home,
  FileText,
  Users,
  Package,
  Wallet,
  Settings,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matchPrefix: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Tableau de bord",
    href: "/dashboard",
    icon: Home,
    matchPrefix: "/dashboard",
  },
  {
    label: "Factures",
    href: "/invoices",
    icon: FileText,
    matchPrefix: "/invoices",
  },
  {
    label: "Clients",
    href: "/clients",
    icon: Users,
    matchPrefix: "/clients",
  },
  {
    label: "Produits",
    href: "/products",
    icon: Package,
    matchPrefix: "/products",
  },
  {
    label: "Paiements",
    href: "/payments",
    icon: Wallet,
    matchPrefix: "/payments",
  },
  {
    label: "Paramètres",
    href: "/settings/company",
    icon: Settings,
    matchPrefix: "/settings",
  },
];
