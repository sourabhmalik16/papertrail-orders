import type { Metadata } from "next";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <main className="track">
      <div className="track-intro">
        <span className="brand">PaperTrail</span>
        <h1>Track your order</h1>
        <p>See where your document is and what happens next.</p>
      </div>
      <div className="track-body">
        <TrackForm />
      </div>
    </main>
  );
}
