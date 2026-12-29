import { CircleAlert, Clock3, Columns3, FolderOpen, List, PauseCircle, Search } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/app/components/Avatar";
import { DueRail } from "@/app/components/DueRail";
import { OrderBoard } from "@/app/components/OrderBoard";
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

type Filters = { stage?: string; timing?: string; q?: string; view?: string };

const TIMING_FILTERS: { value: string; label: string; matches: (t: Timing) => boolean }[] = [
  { value: "", label: "All", matches: () => true },
  { value: "late", label: "Late", matches: (t) => t === "LATE" },
  { value: "at-risk", label: "At risk", matches: (t) => t === "AT_RISK" },
  { value: "late-or-at-risk", label: "Late or at risk", matches: (t) => t === "LATE" || t === "AT_RISK" },
];

function urlFor(filters: Filters) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  return query.size ? `/?${query}` : "/";
}

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const params = await searchParams;
  const stage = params.stage && params.stage in STAGE_LABELS ? (params.stage as Stage) : "";
  const timingFilter = TIMING_FILTERS.find((f) => f.value === params.timing) ?? TIMING_FILTERS[0]!;
  const search = typeof params.q === "string" ? params.q.trim() : "";
  const view = params.view === "board" ? "board" : "";
  const current: Filters = { stage, timing: timingFilter.value, q: search, view };

  const orders = await db.order.findMany();
  const duplicates = possibleDuplicates(orders);

  const all = orders
    .map((order) => ({ order, due: dueDate(order), timing: timing(order, TODAY) }))
    // Soonest due first, with finished orders at the bottom.
    .sort(
      (a, b) =>
        Number(a.timing === "DONE") - Number(b.timing === "DONE") ||
        a.due.localeCompare(b.due) ||
        a.order.reference.localeCompare(b.order.reference),
    );
  const found = all.filter(({ order }) =>
    [order.reference, order.customerName, order.email].some((text) =>
      text.toLowerCase().includes(search.toLowerCase()),
    ),
  );
  const inStage = found.filter((row) => !stage || row.order.stage === stage);
  const inTiming = found.filter((row) => timingFilter.matches(row.timing));
  const rows = inStage.filter((row) => timingFilter.matches(row.timing));

  const count = (matches: (row: (typeof all)[number]) => boolean) => all.filter(matches).length;
  const summary = [
    {
      name: "open",
      label: "Open orders",
      Icon: FolderOpen,
      value: count((r) => r.timing !== "DONE"),
      href: urlFor({ view }),
    },
    {
      name: "late",
      label: "Late",
      Icon: CircleAlert,
      value: count((r) => r.timing === "LATE"),
      href: urlFor({ timing: "late", view }),
    },
    {
      name: "risk",
      label: "At risk",
      Icon: Clock3,
      value: count((r) => r.timing === "AT_RISK"),
      href: urlFor({ timing: "at-risk", view }),
    },
    {
      name: "hold",
      label: "On hold",
      Icon: PauseCircle,
      value: count((r) => r.order.stage === "ON_HOLD"),
      href: urlFor({ stage: "ON_HOLD", view }),
    },
  ];

  return (
    <>
      <div className="page-head">
        <h1>Orders</h1>
        <form className="search" role="search">
          {stage && <input type="hidden" name="stage" value={stage} />}
          {timingFilter.value && <input type="hidden" name="timing" value={timingFilter.value} />}
          {view && <input type="hidden" name="view" value={view} />}
          <Search size={18} aria-hidden />
          <input
            type="search"
            name="q"
            key={search}
            defaultValue={search}
            placeholder="Search by reference, name or email"
            aria-label="Search orders"
          />
        </form>
      </div>

      <div className="summary">
        {summary.map(({ name, label, Icon, value, href }) => (
          <Link key={name} href={href} className={`summary-${name}`}>
            <span className="summary-icon">
              <Icon size={22} aria-hidden />
            </span>
            <span>
              <strong>{value}</strong>
              {label}
            </span>
          </Link>
        ))}
      </div>

      <DueRail rows={rows} today={TODAY} />

      <section className="panel" aria-label="Order list">
        <div className="toolbar">
          <div className="segmented" role="group" aria-label="Filter by timing">
            {TIMING_FILTERS.map((filter) => (
              <Link
                key={filter.value}
                href={urlFor({ ...current, timing: filter.value })}
                aria-current={filter === timingFilter ? "true" : undefined}
              >
                {filter.label} <span>{inStage.filter((row) => filter.matches(row.timing)).length}</span>
              </Link>
            ))}
          </div>
          <div className="segmented" role="group" aria-label="Choose a view">
            <Link href={urlFor({ ...current, view: "" })} aria-current={view ? undefined : "true"}>
              <List size={16} aria-hidden /> List
            </Link>
            <Link href={urlFor({ ...current, view: "board" })} aria-current={view ? "true" : undefined}>
              <Columns3 size={16} aria-hidden /> Board
            </Link>
          </div>
        </div>
        <div className="stage-tabs" role="group" aria-label="Filter by stage">
          {[["", "All stages"], ...Object.entries(STAGE_LABELS)].map(([value, label]) => (
            <Link
              key={value}
              href={urlFor({ ...current, stage: value })}
              aria-current={value === stage ? "true" : undefined}
            >
              {label} <span>{inTiming.filter((row) => !value || row.order.stage === value).length}</span>
            </Link>
          ))}
        </div>

        {rows.length === 0 ? (
          <p className="empty">
            No orders match. <Link href={urlFor({ view })}>Show all orders</Link>
          </p>
        ) : view ? (
          <OrderBoard rows={rows} />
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
                    <div className="person">
                      <Avatar name={order.customerName} />
                      <div>
                        <Link href={`/orders/${order.reference}`}>{order.reference}</Link>
                        <span className="sub">{order.customerName}</span>
                        {duplicates.has(order.reference) && <span className="flag">Possible duplicate</span>}
                      </div>
                    </div>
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
      </section>
    </>
  );
}
