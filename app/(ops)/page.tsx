import Link from "next/link";
import { DueRail } from "@/app/components/DueRail";
import { StageProgress } from "@/app/components/StageProgress";
import { TimingBadge } from "@/app/components/TimingBadge";
import { TODAY } from "@/lib/clock";
import { db } from "@/lib/db";
import { describeDaysLeft, formatDate, plural } from "@/lib/format";
import {
  dueDate,
  neededBeforeDue,
  possibleDuplicates,
  SERVICES,
  STAGE_LABELS,
  timing,
  type Stage,
  type Timing,
} from "@/lib/orders";
import { workingDaysBetween } from "@/lib/workingDays";

type Props = { searchParams: Promise<{ stage?: string; timing?: string; q?: string }> };

const TIMING_FILTERS: { value: string; label: string; matches: (t: Timing) => boolean }[] = [
  { value: "", label: "All", matches: () => true },
  { value: "late", label: "Late", matches: (t) => t === "LATE" },
  { value: "at-risk", label: "At risk", matches: (t) => t === "AT_RISK" },
  { value: "late-or-at-risk", label: "Late or at risk", matches: (t) => t === "LATE" || t === "AT_RISK" },
];

function filterUrl(stage: string, timingFilter: string, search: string) {
  const query = new URLSearchParams();
  if (stage) query.set("stage", stage);
  if (timingFilter) query.set("timing", timingFilter);
  if (search) query.set("q", search);
  return query.size ? `/?${query}` : "/";
}

export default async function OrdersPage({ searchParams }: Props) {
  const params = await searchParams;
  const stage = params.stage && params.stage in STAGE_LABELS ? (params.stage as Stage) : "";
  const timingFilter = TIMING_FILTERS.find((f) => f.value === params.timing) ?? TIMING_FILTERS[0]!;
  const search = typeof params.q === "string" ? params.q.trim() : "";

  const orders = await db.order.findMany();
  const duplicates = possibleDuplicates(orders);

  const all = orders
    .filter(({ reference, customerName, email }) =>
      [reference, customerName, email].some((text) => text.toLowerCase().includes(search.toLowerCase())),
    )
    .map((order) => ({ order, due: dueDate(order), timing: timing(order, TODAY) }))
    // Soonest due first, with finished orders at the bottom.
    .sort(
      (a, b) =>
        Number(a.timing === "DONE") - Number(b.timing === "DONE") ||
        a.due.localeCompare(b.due) ||
        a.order.reference.localeCompare(b.order.reference),
    );
  const inStage = all.filter((row) => !stage || row.order.stage === stage);
  const inTiming = all.filter((row) => timingFilter.matches(row.timing));
  const rows = inStage.filter((row) => timingFilter.matches(row.timing));

  return (
    <>
      <div className="page-head">
        <h1>Orders</h1>
        <form className="search" role="search">
          {stage && <input type="hidden" name="stage" value={stage} />}
          {timingFilter.value && <input type="hidden" name="timing" value={timingFilter.value} />}
          <input
            type="search"
            name="q"
            key={search}
            defaultValue={search}
            placeholder="Reference, name or email"
            aria-label="Search orders"
          />
          <button>Search</button>
        </form>
      </div>

      <DueRail rows={rows} today={TODAY} />

      <div className="filters">
        <div className="timing-filter" role="group" aria-label="Filter by timing">
          {TIMING_FILTERS.map((filter) => (
            <Link
              key={filter.value}
              className={`timing-${filter.value || "all"}`}
              href={filterUrl(stage, filter.value, search)}
              aria-current={filter === timingFilter ? "true" : undefined}
            >
              {filter.label} <span>{inStage.filter((row) => filter.matches(row.timing)).length}</span>
            </Link>
          ))}
        </div>
        <div className="filter-row" role="group" aria-label="Filter by stage">
          {[["", "All stages"], ...Object.entries(STAGE_LABELS)].map(([value, label]) => (
            <Link
              key={value}
              className="chip"
              href={filterUrl(value!, timingFilter.value, search)}
              aria-current={value === stage ? "true" : undefined}
            >
              {label}{" "}
              <span>{inTiming.filter((row) => !value || row.order.stage === value).length}</span>
            </Link>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="empty">
          No orders match. <Link href="/">Show all orders</Link>
        </p>
      ) : (
        <table className="orders">
          <caption>{plural(rows.length, "order")}, soonest due first</caption>
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Service</th>
              <th scope="col">Stage</th>
              <th scope="col">Due</th>
              <th scope="col">Timing</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ order, due, timing }) => (
              <tr key={order.reference}>
                <td className="cell-order">
                  <Link href={`/orders/${order.reference}`}>{order.reference}</Link>
                  <span className="sub">{order.customerName}</span>
                  {duplicates.has(order.reference) && <span className="flag">Possible duplicate</span>}
                </td>
                <td className="cell-service">{SERVICES[order.service].label}</td>
                <td className="cell-stage">
                  {STAGE_LABELS[order.stage]}
                  <StageProgress order={order} />
                  {order.stage === "ON_HOLD" && (
                    <span className={order.holdReason ? "sub" : "flag"}>
                      {order.holdReason ?? "No reason recorded"}
                    </span>
                  )}
                </td>
                <td className="cell-due">
                  {formatDate(due)}
                  {timing !== "DONE" && (
                    <span className="sub">{describeDaysLeft(workingDaysBetween(TODAY, due))}</span>
                  )}
                  {neededBeforeDue(order) && (
                    <span className="flag">Customer needs it {formatDate(order.neededBy!)}</span>
                  )}
                </td>
                <td className="cell-timing">
                  <TimingBadge timing={timing} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
