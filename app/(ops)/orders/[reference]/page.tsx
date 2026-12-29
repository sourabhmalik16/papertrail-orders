import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/app/components/Avatar";
import { StageProgress } from "@/app/components/StageProgress";
import { TimingBadge } from "@/app/components/TimingBadge";
import { TODAY } from "@/lib/clock";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { dueDate, nextStage, possibleDuplicates, SERVICES, STAGE_LABELS, timing } from "@/lib/orders";
import { MoveForm } from "./MoveForm";

type Props = { params: Promise<{ reference: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).reference };
}

const CHANGES = {
  ADVANCE: { label: "Moved", Icon: ArrowRight },
  HOLD: { label: "Put on hold", Icon: Pause },
  RELEASE: { label: "Taken off hold", Icon: Play },
};

export default async function OrderPage({ params }: Props) {
  const { reference } = await params;
  const order = await db.order.findUnique({
    where: { reference },
    include: { history: { orderBy: { id: "desc" } } },
  });
  if (!order) notFound();

  const sameCustomer = await db.order.findMany({ where: { email: order.email } });
  const twins = [...possibleDuplicates(sameCustomer)].filter(
    (other) =>
      other !== order.reference &&
      possibleDuplicates([order, sameCustomer.find((o) => o.reference === other)!]).size > 0,
  );

  return (
    <>
      <Link href="/" className="back">
        <ArrowLeft size={16} aria-hidden /> All orders
      </Link>
      <div className="title-row">
        <Avatar name={order.customerName} />
        <div>
          <h1>{order.reference}</h1>
          <span className="sub">
            {order.customerName}, {SERVICES[order.service].label}
          </span>
        </div>
        <TimingBadge timing={timing(order, TODAY)} />
      </div>
      <StageProgress order={order} labels />

      {twins.length > 0 && (
        <p className="notice">
          Possible duplicate of{" "}
          {twins.map((other) => (
            <Link key={other} href={`/orders/${other}`}>
              {other}
            </Link>
          ))}
          : same customer, service and received date. Check with the customer before working on both.
        </p>
      )}

      <div className="columns">
        <section aria-labelledby="details">
          <h2 id="details">Details</h2>
          <dl className="details">
            <dt>Customer</dt>
            <dd>
              {order.customerName}
              <span className="sub">{order.email}</span>
            </dd>
            <dt>Service</dt>
            <dd>{SERVICES[order.service].label}</dd>
            <dt>Received</dt>
            <dd>{formatDate(order.receivedOn)}</dd>
            <dt>Due</dt>
            <dd>
              {formatDate(dueDate(order))}
              <span className="sub">{SERVICES[order.service].targetDays} working day target</span>
            </dd>
            <dt>Customer needs it</dt>
            <dd>{order.neededBy ? formatDate(order.neededBy) : "No date given"}</dd>
            <dt>Stage</dt>
            <dd>
              {STAGE_LABELS[order.stage]}
              <span className="sub">since {formatDate(order.stageSince)}</span>
            </dd>
            {order.stage === "ON_HOLD" && (
              <>
                <dt>Hold reason</dt>
                <dd>
                  {order.holdReason ?? <span className="flag">No reason recorded</span>}
                  <span className="sub">held from {STAGE_LABELS[order.heldFrom!]}</span>
                </dd>
              </>
            )}
          </dl>
        </section>

        <section aria-labelledby="update">
          <h2 id="update">Update this order</h2>
          {order.stage === "DELIVERED" ? (
            <p>This order is delivered, so there is nothing left to change.</p>
          ) : (
            <MoveForm
              // A new stage means different choices, so start the form afresh.
              key={order.stage}
              reference={order.reference}
              next={nextStage(order.stage)}
              heldFrom={order.heldFrom}
            />
          )}
        </section>
      </div>

      <section aria-labelledby="history" className="panel panel-padded">
        <h2 id="history">History</h2>
        {order.history.length === 0 ? (
          <p className="sub">No changes made in this app yet.</p>
        ) : (
          <ol className="history">
            {order.history.map((change) => {
              const { label, Icon } = CHANGES[change.type];
              return (
                <li key={change.id} className={`change-${change.type.toLowerCase()}`}>
                  <span className="history-icon">
                    <Icon size={16} aria-hidden />
                  </span>
                  <strong>{label}</strong>: {STAGE_LABELS[change.fromStage]} to {STAGE_LABELS[change.toStage]}
                  {change.note && <span className="note">{change.note}</span>}
                  <span className="sub">
                    {change.changedBy},{" "}
                    {change.changedAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
