"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks() {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Orders", active: pathname === "/" || pathname.startsWith("/orders") },
    { href: "/today", label: "Today's 10", active: pathname === "/today" },
    { href: "/track", label: "Customer page", active: false },
  ];
  return (
    <nav aria-label="Main">
      {links.map(({ href, label, active }) => (
        <Link key={href} href={href} aria-current={active ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
