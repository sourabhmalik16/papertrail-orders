"use client";

import { ListChecks, PackageSearch, UserRoundSearch } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks() {
  const pathname = usePathname();
  const links = [
    {
      href: "/",
      label: "Orders",
      Icon: PackageSearch,
      active: pathname === "/" || pathname.startsWith("/orders"),
    },
    { href: "/today", label: "Today's 10", Icon: ListChecks, active: pathname === "/today" },
    { href: "/track", label: "Customer page", Icon: UserRoundSearch, active: false },
  ];
  return (
    <nav aria-label="Main">
      {links.map(({ href, label, Icon, active }) => (
        <Link key={href} href={href} aria-current={active ? "page" : undefined}>
          <Icon size={18} aria-hidden /> {label}
        </Link>
      ))}
    </nav>
  );
}
