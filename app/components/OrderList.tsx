"use client";

import { useState, useEffect } from "react";
import { OrderWithStatus } from "@/app/api/orders/route";
import OrderModal from "./OrderModal";

type FilterType = "ALL" | "LATE" | "AT_RISK" | "HEALTHY";
type StageFilter = "ALL" | string;

export default function OrderList() {
  const [orders, setOrders] = useState<OrderWithStatus[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<OrderWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stageFilter, setStageFilter] = useState<StageFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<FilterType>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<OrderWithStatus | null>(null);

  const STAGES = [
    "RECEIVED",
    "DOCS_CHECKED",
    "SUBMITTED",
    "ISSUED",
    "DELIVERED",
    "ON_HOLD",
  ];

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, stageFilter, statusFilter]);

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

  const filterOrders = () => {
    let filtered = [...orders];

    // Filter by stage
    if (stageFilter !== "ALL") {
      filtered = filtered.filter((o) => o.stage === stageFilter);
    }

    // Filter by status
    if (statusFilter === "LATE") {
      filtered = filtered.filter((o) => o.isLate);
    } else if (statusFilter === "AT_RISK") {
      filtered = filtered.filter((o) => o.isAtRisk && !o.isLate);
    } else if (statusFilter === "HEALTHY") {
      filtered = filtered.filter((o) => !o.isLate && !o.isAtRisk);
    }

    setFilteredOrders(filtered);
  };

  const getStageBadgeClass = (stage: string) => {
    const badgeMap: Record<string, string> = {
      RECEIVED: "badge-received",
      DOCS_CHECKED: "badge-docs-checked",
      SUBMITTED: "badge-submitted",
      ISSUED: "badge-issued",
      DELIVERED: "badge-delivered",
      ON_HOLD: "badge-on-hold",
    };
    return badgeMap[stage] || "";
  };

  const getStatusBadge = (order: OrderWithStatus) => {
    if (order.isLate) return <span className="badge badge-late">LATE</span>;
    if (order.isAtRisk) return <span className="badge badge-at-risk">AT RISK</span>;
    return <span className="badge badge-healthy">OK</span>;
  };

  if (loading) return <div className="loading">Loading orders...</div>;

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="filters">
        <div className="filter-group">
          <label>Stage:</label>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as StageFilter)}
          >
            <option value="ALL">All Stages</option>
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as FilterType)}
          >
            <option value="ALL">All Statuses</option>
            <option value="LATE">Late</option>
            <option value="AT_RISK">At Risk</option>
            <option value="HEALTHY">Healthy</option>
          </select>
        </div>

        <button className="btn-primary btn-sm" onClick={fetchOrders}>
          Refresh
        </button>
      </div>

      <p style={{ marginBottom: "20px", color: "#6c757d" }}>
        Showing {filteredOrders.length} of {orders.length} orders
      </p>

      {filteredOrders.length === 0 ? (
        <div className="empty-state">
          <h3>No orders found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Stage</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td>
                  <strong>{order.reference}</strong>
                </td>
                <td>{order.customerName}</td>
                <td>{order.service.replace("_", " ")}</td>
                <td>
                  <span className={`badge ${getStageBadgeClass(order.stage)}`}>
                    {order.stage.replace("_", " ")}
                  </span>
                </td>
                <td>{getStatusBadge(order)}</td>
                <td>{order.neededBy || "—"}</td>
                <td>
                  <button
                    className="btn-primary btn-sm"
                    onClick={() => setSelectedOrder(order)}
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedOrder && (
        <OrderModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={fetchOrders}
        />
      )}
    </div>
  );
}
