import Link from "next/link";
import { dueRail } from "@/lib/dueRail";
import { formatDate } from "@/lib/format";
import { STAGE_LABELS, timing, type Order } from "@/lib/orders";

type Props = { rows: { order: Order }[]; today: string };

/** When the listed orders are due, one column per working day. */
export function DueRail({ rows, today }: Props) {
  const columns = dueRail(
    rows.map((row) => row.order),
    today,
  );

  return (
    <section className="rail" aria-label="Open orders by due date" tabIndex={0}>
      <div className="rail-head">
        <h2>Due dates</h2>
        <p className="rail-key">
          <span className="key-late">Late</span>
          <span className="key-risk">At risk</span>
          <span className="key-track">On track</span>
          <span className="key-held">On hold</span>
        </p>
      </div>
      <ol>
        {columns.map(({ date, orders }) => {
          const isDay = date !== "earlier" && date !== "later";
          const [weekday, day] = isDay ? formatDate(date).split(/,? (.*)/) : [];
          return (
            <li key={date} className={date === today ? "rail-today" : date < today ? "rail-past" : undefined}>
              <div className="rail-orders">
                {orders.map((order) => (
                  <Link
                    key={order.reference}
                    href={`/orders/${order.reference}`}
                    className={`rail-${timing(order, today).toLowerCase()}${order.stage === "ON_HOLD" ? " rail-held" : ""}`}
                    title={`${order.customerName}, ${STAGE_LABELS[order.stage]}`}
                  >
                    {order.reference}
                  </Link>
                ))}
              </div>
              <div className="rail-day">
                {isDay ? (
                  <>
                    <span>{date === today ? "Today" : weekday}</span> {day}
                  </>
                ) : (
                  <span>{date === "earlier" ? "Earlier" : "Later"}</span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
