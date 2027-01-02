"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  House,
  ArrowLeftRight,
  CalendarDays,
  ChartPie,
  Settings,
  type LucideIcon,
} from "lucide-react";
import site from "@/site.json";

const icons: Record<string, LucideIcon> = {
  home: House,
  list: ArrowLeftRight,
  calendar: CalendarDays,
  budget: ChartPie,
  settings: Settings,
};

export function Brand() {
  return (
    <span className="brand">
      <Image
        src="/icons/icon.svg?v=2"
        alt=""
        width={40}
        height={40}
        unoptimized
        className="rounded-xl"
      />
      {site.name}
    </span>
  );
}

export function Header() {
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="topbar">
        <Link href="/" aria-label={site.name + " — página inicial"}>
          <Brand />
        </Link>
        <nav aria-label="Principal">
          {site.navigation.map((item) => {
            const Icon = icons[item.icon] ?? House;
            return (
              <Link
                key={item.path}
                href={item.path}
                aria-current={path === item.path ? "page" : undefined}
              >
                <Icon aria-hidden size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
