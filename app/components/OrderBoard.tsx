import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { SERVICES, STAGE_LABELS, type Order, type Stage, type Timing } from "@/lib/orders";
import { Avatar } from "./Avatar";
import { TimingBadge } from "./TimingBadge";

type Props = { rows: { order: Order; due: string; timing: Timing }[] };

/** The same orders as the list, with one column for each stage. */
export function OrderBoard({ rows }: Props) {
  return (
    <div className="board" tabIndex={0} role="region" aria-label="Orders by stage">
      {(Object.keys(STAGE_LABELS) as Stage[]).map((stage) => {
        const inStage = rows.filter((row) => row.order.stage === stage);
        return (
          <section key={stage} className={`board-column stage-${stage.toLowerCase()}`}>
            <h2>
              {STAGE_LABELS[stage]} <span>{inStage.length}</span>
            </h2>
            {inStage.map(({ order, due, timing }) => (
              <Link key={order.reference} href={`/orders/${order.reference}`} className="board-card">
                <span className="board-top">
                  <strong>{order.reference}</strong>
                  <TimingBadge timing={timing} />
                </span>
                <span>{SERVICES[order.service].label}</span>
                <span className="board-foot">
                  <span className="person">
                    <Avatar name={order.customerName} /> {order.customerName}
                  </span>
                  <span className="board-due">
                    <CalendarClock size={14} aria-hidden /> {formatDate(due)}
                  </span>
                </span>
              </Link>
            ))}
            {inStage.length === 0 && <p className="board-empty">No orders</p>}
          </section>
        );
      })}
    </div>
  );
}
