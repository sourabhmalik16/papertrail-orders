"use client";

import { useState } from "react";
import { OrderWithStatus } from "@/app/api/orders/route";
import { STAGE_ORDER } from "@/lib/orderLogic";

interface OrderModalProps {
  order: OrderWithStatus;
  onClose: () => void;
  onUpdate: () => void;
}

export default function OrderModal({ order, onClose, onUpdate }: OrderModalProps) {
  const [action, setAction] = useState<"move" | "hold" | "release">("move");
  const [changedBy, setChangedBy] = useState("");
  const [holdReason, setHoldReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const getNextStage = () => {
    const idx = STAGE_ORDER.indexOf(order.stage);
    if (idx === -1 || idx === STAGE_ORDER.length - 1) return null;
    return STAGE_ORDER[idx + 1];
  };

  const handleAction = async () => {
    if (!changedBy.trim()) {
      setMessage("Please enter your name");
      return;
    }

    setLoading(true);
    try {
      if (action === "move") {
        const nextStage = getNextStage();
        if (!nextStage) {
          setMessage("Cannot move to next stage");
          return;
        }

        const res = await fetch(`/api/orders/${order.id}/move`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetStage: nextStage, changedBy }),
        });

        if (!res.ok) {
          const error = await res.json();
          setMessage(`Error: ${error.error}`);
          return;
        }

        setMessage("Order moved successfully!");
        setTimeout(() => {
          onUpdate();
          onClose();
        }, 1000);
      } else if (action === "hold") {
        const res = await fetch(`/api/orders/${order.id}/hold`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "hold", holdReason, changedBy }),
        });

        if (!res.ok) {
          const error = await res.json();
          setMessage(`Error: ${error.error}`);
          return;
        }

        setMessage("Order placed on hold");
        setTimeout(() => {
          onUpdate();
          onClose();
        }, 1000);
      } else if (action === "release") {
        const res = await fetch(`/api/orders/${order.id}/hold`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "release", changedBy }),
        });

        if (!res.ok) {
          const error = await res.json();
          setMessage(`Error: ${error.error}`);
          return;
        }

        setMessage("Order released from hold");
        setTimeout(() => {
          onUpdate();
          onClose();
        }, 1000);
      }
    } catch (error) {
      setMessage(`Error: ${String(error)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Manage Order {order.reference}</h2>
          <button className="btn-secondary" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="card">
          <p>
            <strong>Customer:</strong> {order.customerName}
          </p>
          <p>
            <strong>Service:</strong> {order.service}
          </p>
          <p>
            <strong>Current Stage:</strong> {order.stage}
          </p>
          {order.neededBy && (
            <p>
              <strong>Due Date:</strong> {order.neededBy}
            </p>
          )}
        </div>

        <div className="form-group">
          <label>Action:</label>
          <select value={action} onChange={(e) => setAction(e.target.value as any)}>
            {order.stage !== "DELIVERED" && <option value="move">Move to Next Stage</option>}
            {order.stage !== "DELIVERED" && order.stage !== "ON_HOLD" && (
              <option value="hold">Put On Hold</option>
            )}
            {order.stage === "ON_HOLD" && <option value="release">Release from Hold</option>}
          </select>
        </div>

        {action === "hold" && (
          <div className="form-group">
            <label>Hold Reason:</label>
            <textarea
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              placeholder="e.g., Missing documents, Unclear information"
            />
          </div>
        )}

        <div className="form-group">
          <label>Your Name:</label>
          <input
            type="text"
            value={changedBy}
            onChange={(e) => setChangedBy(e.target.value)}
            placeholder="e.g., John Smith"
          />
        </div>

        {message && (
          <div className={`alert ${message.includes("Error") ? "alert-error" : "alert-success"}`}>
            {message}
          </div>
        )}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className="btn-primary"
            onClick={handleAction}
            disabled={loading || !changedBy.trim()}
          >
            {loading ? "Processing..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
