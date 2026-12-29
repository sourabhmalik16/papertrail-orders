import type { Metadata } from "next";
import { Brand } from "@/app/components/Brand";
import { ThemeToggle } from "@/app/components/ThemeToggle";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <main className="track">
      <div className="track-intro">
        <div className="track-top">
          <Brand />
          <ThemeToggle />
        </div>
        <h1>Track your order</h1>
        <p>See where your document is and what happens next.</p>
      </div>
      <div className="track-body">
        <TrackForm />
      </div>
    </main>
  );
}
