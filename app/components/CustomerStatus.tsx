"use client";

import { useState } from "react";

interface CustomerStatusResponse {
  reference: string;
  stage: string;
  description: string;
  customerName: string;
  targetDate?: string;
  message?: string;
  error?: string;
}

export default function CustomerStatus() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<CustomerStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim() || !email.trim()) {
      return;
    }

    setLoading(true);
    setSubmitted(true);
    try {
      const res = await fetch("/api/customer/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: reference.trim(),
          email: email.trim().toLowerCase(),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus(data);
      } else {
        setStatus({
          reference: "",
          stage: "ERROR",
          description: data.error || "An error occurred",
          customerName: "",
        });
      }
    } catch (error) {
      setStatus({
        reference: "",
        stage: "ERROR",
        description: "Failed to look up order. Please try again.",
        customerName: "",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (stage: string) => {
    const colorMap: Record<string, string> = {
      RECEIVED: "#0d6efd",
      DOCS_CHECKED: "#0d6efd",
      SUBMITTED: "#fd7e14",
      ISSUED: "#198754",
      DELIVERED: "#198754",
      ON_HOLD: "#dc3545",
      ERROR: "#dc3545",
    };
    return colorMap[stage] || "#6c757d";
  };

  const getStageEmoji = (stage: string) => {
    const emojiMap: Record<string, string> = {
      RECEIVED: "📋",
      DOCS_CHECKED: "✅",
      SUBMITTED: "🚀",
      ISSUED: "⚡",
      DELIVERED: "🎉",
      ON_HOLD: "⏸️",
      ERROR: "❌",
    };
    return emojiMap[stage] || "📋";
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">Track Your Order</div>
        <p>Enter your order reference and email to check the status of your document.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Order Reference</label>
            <input
              type="text"
              placeholder="e.g., PT-1001"
              value={reference}
              onChange={(e) => setReference(e.target.value.toUpperCase())}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading || !reference.trim() || !email.trim()}>
            {loading ? "Looking up..." : "Track Order"}
          </button>
        </form>
      </div>

      {submitted && status && (
        <div
          className="card"
          style={{
            borderTop: `4px solid ${getStatusColor(status.stage)}`,
            marginTop: "30px",
          }}
        >
          {status.stage === "ERROR" ? (
            <div className="alert alert-error">{status.description}</div>
          ) : (
            <>
              <div style={{ textAlign: "center", paddingTop: "20px" }}>
                <div style={{ fontSize: "3rem", marginBottom: "10px" }}>
                  {getStageEmoji(status.stage)}
                </div>
                <h2 style={{ color: getStatusColor(status.stage), marginBottom: "10px" }}>
                  {status.stage.replace(/_/g, " ")}
                </h2>
                <p style={{ fontSize: "1.1rem", color: "#6c757d" }}>Hi {status.customerName}!</p>
              </div>

              <div className="card" style={{ marginTop: "20px", backgroundColor: "#f8f9fa" }}>
                <p>{status.description}</p>

                {status.message && (
                  <div style={{ marginTop: "15px", padding: "10px", backgroundColor: "white", borderRadius: "4px" }}>
                    <strong>Update:</strong> {status.message}
                  </div>
                )}

                {status.targetDate && (
                  <div style={{ marginTop: "15px", padding: "10px", backgroundColor: "white", borderRadius: "4px" }}>
                    <strong>Target Delivery Date:</strong> {status.targetDate}
                  </div>
                )}
              </div>

              {status.stage !== "DELIVERED" && status.stage !== "ON_HOLD" && (
                <div
                  style={{
                    marginTop: "20px",
                    padding: "15px",
                    backgroundColor: "#d1ecf1",
                    borderLeft: "4px solid #0c5460",
                    borderRadius: "4px",
                  }}
                >
                  <strong>Next Steps:</strong>
                  <p style={{ marginTop: "8px" }}>
                    We're working on your document. You'll receive an email update when it's ready. If you don't hear
                    from us within the target date, please contact us at support@papertrail.example.com.
                  </p>
                </div>
              )}

              {status.stage === "ON_HOLD" && (
                <div
                  style={{
                    marginTop: "20px",
                    padding: "15px",
                    backgroundColor: "#f8d7da",
                    borderLeft: "4px solid #721c24",
                    borderRadius: "4px",
                  }}
                >
                  <strong>Action Required:</strong>
                  <p style={{ marginTop: "8px" }}>
                    We need additional information to continue processing your order. Please contact us at
                    support@papertrail.example.com.
                  </p>
                </div>
              )}

              {status.stage === "DELIVERED" && (
                <div
                  style={{
                    marginTop: "20px",
                    padding: "15px",
                    backgroundColor: "#d4edda",
                    borderLeft: "4px solid #155724",
                    borderRadius: "4px",
                  }}
                >
                  <strong>✅ All Done!</strong>
                  <p style={{ marginTop: "8px" }}>
                    Your document has been delivered. Check your email or your registered delivery service for tracking
                    details.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
