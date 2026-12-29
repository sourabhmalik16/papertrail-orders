import { NavLinks } from "@/app/components/NavLinks";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <header className="sidebar">
        <span className="brand">PaperTrail</span>
        <NavLinks />
        <p className="sidebar-date">
          Today is
          <strong>{formatDate(TODAY, "long")}</strong>
        </p>
      </header>
      <main className="page">{children}</main>
    </div>
  );
}
