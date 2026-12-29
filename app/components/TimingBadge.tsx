import { CircleAlert, CircleCheck, Clock3, PackageCheck } from "lucide-react";
import { TIMING_LABELS, type Timing } from "@/lib/orders";

const ICONS = { LATE: CircleAlert, AT_RISK: Clock3, ON_TRACK: CircleCheck, DONE: PackageCheck };

export function TimingBadge({ timing }: { timing: Timing }) {
  const Icon = ICONS[timing];
  return (
    <span className={`badge badge-${timing.toLowerCase()}`}>
      <Icon size={14} aria-hidden /> {TIMING_LABELS[timing]}
    </span>
  );
}
