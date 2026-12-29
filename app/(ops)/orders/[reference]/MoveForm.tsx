"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { STAGE_LABELS, type Stage } from "@/lib/orders";

type Props = { reference: string; next: Stage | null; heldFrom: Stage | null };

const NAME_KEY = "papertrail.name";

// Remembering the name is a convenience, so storage being blocked is fine.
function storedName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
}
function storeName(name: string) {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {}
}

export function MoveForm({ reference, next, heldFrom }: Props) {
  const router = useRouter();
  const [by, setBy] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = sending || refreshing;

  useEffect(() => setBy(storedName()), []);

  async function send(move: object) {
    setError("");
    setSending(true);
    try {
      const response = await fetch(`/api/orders/${reference}/moves`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...move, by }),
      });
      if (!response.ok) {
        setError((await response.json()).error);
        return;
      }
      storeName(by.trim());
      startRefresh(() => router.refresh());
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="move-form">
      <label>
        Your name
        <input value={by} onChange={(e) => setBy(e.target.value)} autoComplete="name" maxLength={80} />
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {next ? (
        <>
          <button className="primary" disabled={busy} onClick={() => send({ action: "advance", to: next })}>
            Move to {STAGE_LABELS[next]}
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send({ action: "hold", reason });
            }}
          >
            <label>
              Reason for hold
              <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
            </label>
            <button disabled={busy}>Put on hold</button>
          </form>
        </>
      ) : (
        <button className="primary" disabled={busy} onClick={() => send({ action: "release" })}>
          Take off hold{heldFrom && ` and return to ${STAGE_LABELS[heldFrom]}`}
        </button>
      )}
    </div>
  );
}
