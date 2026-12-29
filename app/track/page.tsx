import type { Metadata } from "next";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <main className="track">
      <span className="brand">PaperTrail</span>
      <h1>Track your order</h1>
      <TrackForm />
    </main>
  );
}
