"use client";

import { useState, useEffect } from "react";
import { PrioritizedOrder } from "@/app/api/orders/prioritize/route";

export default function PrioritizedOrders() {
  const [orders, setOrders] = useState<PrioritizedOrder[]>([]);
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPrioritized();
  }, []);

  const fetchPrioritized = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders/prioritize?limit=10");
      const data = await res.json();
      setOrders(data.recommended);
      setExplanation(data.explanation);
      setError("");
    } catch (err) {
      setError("Failed to load prioritized orders");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityClass = (priority: number) => {
    if (priority === 0) return "priority-high";
    if (priority < 30) return "priority-medium";
    return "priority-low";
  };

  if (loading) return <div className="loading">Loading prioritized orders...</div>;

  return (
    <div>
      <div className="card">
        <div className="card-header">📊 Which 10 Orders Should I Work On?</div>
        <p>{explanation}</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ marginBottom: "20px" }}>
        <button className="btn-primary btn-sm" onClick={fetchPrioritized}>
          Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>All orders delivered!</h3>
          <p>Congratulations! No more work needed.</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Priority</th>
              <th>Reference</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Stage</th>
              <th>Reason</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, idx) => (
              <tr key={order.id}>
                <td>
                  <span className={`priority-score ${getPriorityClass(order.priority)}`}>
                    #{idx + 1}
                  </span>
                </td>
                <td>
                  <strong>{order.reference}</strong>
                </td>
                <td>{order.customerName}</td>
                <td>{order.service}</td>
                <td>{order.stage.replace("_", " ")}</td>
                <td>
                  <small>{order.reason}</small>
                </td>
                <td>{order.neededBy || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="card" style={{ marginTop: "30px" }}>
        <div className="card-header">📋 Part 2: Solution Explanation</div>
        <h3>Algorithm</h3>
        <p>
          This prioritization system uses a scoring approach that ranks orders by their business impact:
        </p>
        <ol>
          <li>
            <strong>LATE orders (Priority 0)</strong> - Due dates have passed. These are urgent and
            should be completed immediately.
          </li>
          <li>
            <strong>AT RISK orders (Priority 10)</strong> - Due within 2 working days. These need
            attention to prevent becoming late.
          </li>
          <li>
            <strong>ON HOLD orders (Priority 20)</strong> - Blocked waiting for action. Usually quick
            to resolve, unblocking progress.
          </li>
          <li>
            <strong>Orders with deadline (Priority 50)</strong> - Have customer deadlines but are
            on track.
          </li>
          <li>
            <strong>No deadline orders (Priority 80)</strong> - Lower urgency, work on these when
            others are cleared.
          </li>
        </ol>

        <h3>When This Would Pick Badly</h3>
        <p>
          This algorithm assumes all services are equally important and all late orders are equally
          urgent. It could pick badly if:
        </p>
        <ul>
          <li>Some customers are more valuable than others (VIP clients)</li>
          <li>Some orders have higher profit margins</li>
          <li>Some orders are prerequisites for others (batch dependencies)</li>
          <li>Your team has different skill levels (one person faster at fingerprints)</li>
        </ul>

        <h3>Questions Before Building More</h3>
        <p>Before adding complexity, I'd ask:</p>
        <ol>
          <li>
            <strong>Who are your high-value customers?</strong> Do we need to weight by customer
            tier?
          </li>
          <li>
            <strong>Are there service-specific bottlenecks?</strong> Do certain services have longer
            processing times?
          </li>
          <li>
            <strong>Do orders batch?</strong> Do some customers order multiple documents together?
          </li>
          <li>
            <strong>How do you measure success?</strong> Is it on-time delivery rate, revenue, or
            customer satisfaction?
          </li>
        </ol>
      </div>
    </div>
  );
}
