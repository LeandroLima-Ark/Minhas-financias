"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { HomeIcon, ProfileIcon } from "./icons";
import site from "@/site.json";

const icons: Record<string, typeof HomeIcon> = { home: HomeIcon, profile: ProfileIcon };

export function Brand() {
  return <span className="brand">
    <Image src="/icons/icon.svg" alt="" width={36} height={36} unoptimized className="rounded-xl" />
    {site.name}
  </span>;
}

export function Header() {
  const path = usePathname();
  return <header className="site-header">
    <div className="topbar">
      <Link href="/" aria-label={site.name + " — página inicial"}><Brand /></Link>
      <nav aria-label="Principal">
        {site.navigation.map(item => {
          const Icon = icons[item.icon] ?? HomeIcon;
          return <Link key={item.path} href={item.path} aria-current={path === item.path ? "page" : undefined}>
            <Icon />{item.label}
          </Link>;
        })}
      </nav>
    </div>
  </header>;
}
