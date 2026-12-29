"use client";

import { useState, useEffect } from "react";
import { OrderWithStatus } from "@/app/api/orders/route";

interface HistoryEntry {
  id: number;
  orderId: number;
  changeType: string;
  fromValue: string | null;
  toValue: string | null;
  changedAt: string;
  changedBy: string;
}

export default function OrderHistory() {
  const [orders, setOrders] = useState<OrderWithStatus[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (selectedOrderId) {
      fetchHistory(selectedOrderId);
    }
  }, [selectedOrderId]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(data);
      setError("");
    } catch (err) {
      setError("Failed to load orders");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (orderId: number) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/history`);
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      setError("Failed to load history");
      console.error(err);
    }
  };

  const getChangeDescription = (entry: HistoryEntry) => {
    switch (entry.changeType) {
      case "STAGE_CHANGE":
        return `Moved from ${entry.fromValue} to ${entry.toValue}`;
      case "HOLD":
        return `Placed on hold (from ${entry.fromValue})`;
      case "RELEASE":
        return `Released from hold (back to ${entry.toValue})`;
      case "HOLD_REASON":
        return `Hold reason: ${entry.toValue}`;
      default:
        return entry.changeType;
    }
  };

  const getChangeIcon = (changeType: string) => {
    switch (changeType) {
      case "STAGE_CHANGE":
        return "→";
      case "HOLD":
        return "⏸️";
      case "RELEASE":
        return "▶️";
      default:
        return "•";
    }
  };

  if (loading) return <div className="loading">Loading order history...</div>;

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="card-header">📜 Order History</div>
        <p>Select an order to view all changes made to it.</p>

        <div className="form-group">
          <label>Select Order:</label>
          <select
            value={selectedOrderId || ""}
            onChange={(e) => setSelectedOrderId(e.target.value ? parseInt(e.target.value) : null)}
          >
            <option value="">— Choose an order —</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.reference} - {order.customerName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedOrderId && (
        <>
          {history.length === 0 ? (
            <div className="empty-state">
              <h3>No history yet</h3>
              <p>No changes have been recorded for this order.</p>
            </div>
          ) : (
            <div className="card">
              <div className="card-header">Changes for {orders.find((o) => o.id === selectedOrderId)?.reference}</div>

              <div
                style={{
                  borderLeft: "2px solid #0d6efd",
                  paddingLeft: "20px",
                  position: "relative",
                }}
              >
                {history.map((entry, idx) => (
                  <div key={entry.id} style={{ marginBottom: "20px", position: "relative" }}>
                    <div
                      style={{
                        position: "absolute",
                        left: "-28px",
                        top: "0px",
                        width: "16px",
                        height: "16px",
                        backgroundColor: "#0d6efd",
                        borderRadius: "50%",
                        border: "2px solid white",
                      }}
                    />

                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <div>
                        <p style={{ fontWeight: "600", marginBottom: "4px" }}>
                          {getChangeIcon(entry.changeType)} {getChangeDescription(entry)}
                        </p>
                        <p style={{ color: "#6c757d", fontSize: "0.9rem" }}>
                          by <strong>{entry.changedBy}</strong> on{" "}
                          {new Date(entry.changedAt).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
