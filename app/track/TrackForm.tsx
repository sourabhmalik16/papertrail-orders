"use client";

import { Check, Pause } from "lucide-react";
import { useState } from "react";
import { formatDate } from "@/lib/format";
import type { TrackingView } from "@/lib/tracking";

export function TrackForm() {
  const [view, setView] = useState<TrackingView | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function lookUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setView(null);
    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const body = await response.json();
      if (response.ok) setView(body);
      else setError(body.error);
    } catch {
      setError("We couldn't check your order just now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={lookUp} className="track-form">
        <label>
          Order reference
          <input name="reference" placeholder="PT-1234" autoCapitalize="characters" required />
        </label>
        <label>
          Email used for the order
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <button className="primary" disabled={busy}>
          {busy ? "Checking" : "Check my order"}
        </button>
      </form>

      <div aria-live="polite">
        {error && <p className="error">{error}</p>}
        {view && <Result view={view} />}
      </div>
    </>
  );
}

function Result({ view }: { view: TrackingView }) {
  return (
    <section className="result">
      <p className="sub">
        {view.service}, order {view.reference}, received {formatDate(view.receivedOn)}
      </p>
      <h2>{view.headline}</h2>
      <p>{view.detail}</p>
      {view.targetDate && (
        <p>
          Our target is to finish by <strong>{formatDate(view.targetDate, "long")}</strong>.
        </p>
      )}
      <ol className="steps">
        {view.steps.map((step) => (
          <li
            key={step.label}
            className={`step-${step.state}${view.paused && step.state === "current" ? " step-paused" : ""}`}
            aria-current={step.state === "current" ? "step" : undefined}
          >
            <span className="step-dot">
              {step.state === "done" && <Check size={14} aria-hidden />}
              {view.paused && step.state === "current" && <Pause size={13} aria-hidden />}
            </span>
            {step.label}
            {view.paused && step.state === "current" && " (paused here)"}
          </li>
        ))}
      </ol>
    </section>
  );
}
