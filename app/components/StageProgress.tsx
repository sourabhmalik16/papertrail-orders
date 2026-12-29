import { Check, Pause } from "lucide-react";
import { STAGE_LABELS, STAGES, type Order } from "@/lib/orders";

type Props = { order: Pick<Order, "stage" | "heldFrom">; labels?: boolean };

/** How far an order has got through the five stages. A held order shows where it stopped. */
export function StageProgress({ order, labels = false }: Props) {
  const held = order.stage === "ON_HOLD";
  const reached = STAGES.findIndex((stage) => stage === (order.heldFrom ?? order.stage));

  return (
    <ol
      className={`progress${labels ? " progress-labelled" : ""}${held ? " progress-held" : ""}`}
      aria-hidden={labels ? undefined : true}
    >
      {STAGES.map((stage, index) => (
        <li
          key={stage}
          className={index <= reached ? "reached" : undefined}
          aria-current={index === reached ? "step" : undefined}
        >
          {labels && (
            <>
              <span className="progress-dot">
                {held && index === reached ? (
                  <Pause size={16} aria-hidden />
                ) : index < reached || order.stage === "DELIVERED" ? (
                  <Check size={16} aria-hidden />
                ) : (
                  index + 1
                )}
              </span>
              {STAGE_LABELS[stage]}
              {held && index === reached && " (on hold)"}
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
