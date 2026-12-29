import type { Metadata } from "next";
import { Avatar } from "@/app/components/Avatar";
import Link from "next/link";
import { StageProgress } from "@/app/components/StageProgress";
import { TODAY } from "@/lib/clock";
import { PICKS_PER_DAY, rankOrders } from "@/lib/dailyPicks";
import { db } from "@/lib/db";
import { describeDaysLeft, formatDate, plural } from "@/lib/format";
import { SERVICES, STAGE_LABELS } from "@/lib/orders";

export const metadata: Metadata = { title: "Today's 10" };
export const dynamic = "force-dynamic"; // always read the latest orders

export default async function TodayPage() {
  const ranked = rankOrders(await db.order.findMany(), TODAY);
  const picks = ranked.slice(0, PICKS_PER_DAY);
  const leftOut = ranked.slice(PICKS_PER_DAY);

  return (
    <>
      <h1>Today&apos;s 10</h1>
      <p className="intro">
        The open orders with the least room to spare: working days left, minus steps still to do. The deadline
        is our target or the customer&apos;s date, whichever comes first.
      </p>

      {picks.length === 0 && <p className="empty">Nothing is open. Every order has been delivered.</p>}

      <ol className="picks">
        {picks.map((pick, index) => (
          <li key={pick.order.reference}>
            <span className="rank" aria-hidden="true">
              {index + 1}
            </span>
            <div className="pick-main">
              <Avatar name={pick.order.customerName} />
              <div>
                <Link href={`/orders/${pick.order.reference}`}>{pick.action}</Link>
                <span className="sub">
                  {pick.order.reference}, {pick.order.customerName}, {SERVICES[pick.order.service].label}
                </span>
              </div>
            </div>
            <div className="pick-stage">
              <StageProgress order={pick.order} />
              <span className="sub">
                {plural(pick.stepsLeft, "step")} to go from{" "}
                {STAGE_LABELS[pick.order.heldFrom ?? pick.order.stage].toLowerCase()}
              </span>
            </div>
            <div className="pick-why">
              <strong
                className={pick.daysLeft < 0 ? "text-late" : pick.daysLeft < 3 ? "text-risk" : undefined}
              >
                {describeDaysLeft(pick.daysLeft)}
              </strong>
              <span className="sub">
                {pick.deadlineIsCustomers ? "Customer needs it" : "Target"} {formatDate(pick.deadline)}
              </span>
            </div>
          </li>
        ))}
      </ol>

      {leftOut.length > 0 && (
        <p className="left-out">
          Not picked today ({leftOut.length}):{" "}
          {leftOut.map((pick, index) => (
            <span key={pick.order.reference}>
              {index > 0 && ", "}
              <Link href={`/orders/${pick.order.reference}`}>{pick.order.reference}</Link>
            </span>
          ))}
        </p>
      )}
    </>
  );
}
