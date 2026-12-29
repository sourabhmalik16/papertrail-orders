import { TIMING_LABELS, type Timing } from "@/lib/orders";

export function TimingBadge({ timing }: { timing: Timing }) {
  return <span className={`badge badge-${timing.toLowerCase()}`}>{TIMING_LABELS[timing]}</span>;
}
