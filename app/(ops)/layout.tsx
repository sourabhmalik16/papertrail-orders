import { NavLinks } from "@/app/components/NavLinks";
import { TODAY } from "@/lib/clock";
import { formatDate } from "@/lib/format";

export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">PaperTrail</span>
          <NavLinks />
          <span className="topbar-date">{formatDate(TODAY, "long")}</span>
        </div>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
