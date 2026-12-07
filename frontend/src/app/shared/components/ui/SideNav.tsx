"use client";

import { House, ListBullets, Gear, ShieldStar, AddressBook, ClockCounterClockwise, Scales } from "@phosphor-icons/react";
import { useNavigate, useLocation } from "react-router-dom";
import { PixIcon } from "./PixIcon";
import { useSession } from "@/app/core/auth/SessionProvider";

interface NavItem {
  label: string;
  icon: (active: boolean) => React.ReactNode;
  path: string;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    label: "Início",
    path: "/dashboard",
    icon: (active) => <House size={22} weight={active ? "fill" : "regular"} />,
  },
  {
    label: "Extrato",
    path: "/extrato",
    icon: (active) => (
      <ListBullets size={22} weight={active ? "fill" : "regular"} />
    ),
  },
  {
    label: "Contatos PIX",
    path: "/contacts",
    icon: (active) => <AddressBook size={22} weight={active ? "fill" : "regular"} />,
  },
  {
    label: "Atividade",
    path: "/activity",
    icon: (active) => <ClockCounterClockwise size={22} weight={active ? "fill" : "regular"} />,
  },
  {
    label: "Chaves",
    path: "/keys",
    icon: (active) => <PixIcon size={22} className={active ? "opacity-100" : "opacity-50"} />,
  },
  {
    label: "Disputas",
    path: "/disputas",
    icon: (active) => <Scales size={22} weight={active ? "fill" : "regular"} />,
  },
  {
    label: "Ajustes",
    path: "/ajustes",
    icon: (active) => <Gear size={22} weight={active ? "fill" : "regular"} />,
  },
  {
    label: "Admin",
    path: "/admin",
    adminOnly: true,
    icon: (active) => <ShieldStar size={22} weight={active ? "fill" : "regular"} />,
  },
];

export function SideNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useSession();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'OWNER';
  const currentPath = pathname.replace(/\/$/, "") || "/";

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside className="hidden md:flex flex-col w-72 min-h-screen border-r border-bg-input bg-bg shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-bg-input">
        <img src="/assets/images/logo-do-banco.jpeg" alt="SidBanc" className="w-8 h-8 rounded-lg object-cover" />
        <span className="text-base font-bold text-text">SidBanc</span>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1 p-3 flex-1" aria-label="Navegação principal">
        {visibleItems.map((item) => {
          const isActive = currentPath === item.path;
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
                ${
                  isActive
                    ? "bg-brand-element/10 text-brand-element"
                    : item.adminOnly
                    ? "text-text-warning/80 hover:bg-bg-input hover:text-text-warning"
                    : "text-text-secondary hover:bg-bg-input hover:text-text"
                }`}
            >
              {item.icon(isActive)}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
