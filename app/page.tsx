"use client";

import { useState, useEffect } from "react";
import OrderList from "./components/OrderList";
import OrderHistory from "./components/OrderHistory";
import PrioritizedOrders from "./components/PrioritizedOrders";
import CustomerStatus from "./components/CustomerStatus";

type Tab = "orders" | "prioritize" | "customer" | "history";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("orders");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Check if we need to initialize data
    const checkInit = async () => {
      try {
        const res = await fetch("/api/orders");
        const data = await res.json();
        if (data.length === 0) {
          // Initialize with sample data
          await fetch("/api/init", { method: "POST" });
          setInitialized(true);
        } else {
          setInitialized(true);
        }
      } catch (error) {
        console.error("Init check error:", error);
        setInitialized(true); // Continue anyway
      }
    };

    checkInit();
  }, []);

  if (!initialized) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <main>
      <header>
        <h1>📋 PaperTrail Order Tracking</h1>
        <p style={{ color: "#6c757d", marginTop: "5px" }}>
          Monday 11 January 2027 | Manage orders and track progress
        </p>
      </header>

      <div className="nav-tabs">
        <button
          className={`nav-tab ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          Orders
        </button>
        <button
          className={`nav-tab ${activeTab === "prioritize" ? "active" : ""}`}
          onClick={() => setActiveTab("prioritize")}
        >
          Prioritize (Part 2)
        </button>
        <button
          className={`nav-tab ${activeTab === "customer" ? "active" : ""}`}
          onClick={() => setActiveTab("customer")}
        >
          Customer Status
        </button>
        <button
          className={`nav-tab ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          History
        </button>
      </div>

      {activeTab === "orders" && <OrderList />}
      {activeTab === "prioritize" && <PrioritizedOrders />}
      {activeTab === "customer" && <CustomerStatus />}
      {activeTab === "history" && <OrderHistory />}
    </main>
  );
}
