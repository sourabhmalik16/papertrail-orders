import { CalendarDays } from "lucide-react";
import { Brand } from "@/app/components/Brand";
import { NavLinks } from "@/app/components/NavLinks";
import { ThemeToggle } from "@/app/components/ThemeToggle";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <header className="sidebar">
        <Brand />
        <NavLinks />
        <div className="sidebar-foot">
          <span className="sidebar-date">
            <CalendarDays size={16} aria-hidden /> {formatDate(TODAY)} {TODAY.slice(0, 4)}
          </span>
          <ThemeToggle />
        </div>
      </header>
      <main className="page">{children}</main>
    </div>
  );
}
