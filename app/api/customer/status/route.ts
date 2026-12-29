import { prisma } from "@/lib/prisma";
import { isLate, isAtRisk, getToday } from "@/lib/dates";

const STAGE_DESCRIPTIONS: Record<string, string> = {
  RECEIVED: "We've received your order and are processing it.",
  DOCS_CHECKED: "We're reviewing your documents.",
  SUBMITTED: "We've submitted your documents for official processing.",
  ISSUED: "Your document has been issued and is ready for delivery.",
  DELIVERED: "Your document has been delivered.",
  ON_HOLD: "Your order is on hold due to missing or unclear information.",
};

export async function POST(req: Request) {
  try {
    const { reference, email } = await req.json();

    if (!reference || !email) {
      return Response.json(
        { error: "reference and email are required" },
        { status: 400 }
      );
    }

    // Find order
    const order = await prisma.order.findUnique({
      where: { reference: reference.trim() },
    });

    if (!order) {
      return Response.json(
        { error: "Order not found. Please check your reference number." },
        { status: 404 }
      );
    }

    // Verify email matches (case-insensitive)
    if (order.email !== email.toLowerCase().trim()) {
      return Response.json(
        { error: "Email does not match our records." },
        { status: 403 }
      );
    }

    // Don't show sensitive info
    const response: any = {
      reference: order.reference,
      stage: order.stage,
      description: STAGE_DESCRIPTIONS[order.stage] || "Processing your order...",
      customerName: order.customerName,
    };

    // Only show deadline if it's customer-facing useful
    if (order.stage !== "DELIVERED" && order.neededBy) {
      const today = getToday();
      const dueDate = new Date(order.neededBy);

      if (order.stage === "ON_HOLD") {
        response.message =
          order.holdReason ||
          "Your order is on hold. Please contact us for details.";
      } else if (isLate(order.neededBy, order.stage)) {
        response.message = "This order is delayed. We apologize and are prioritizing it.";
      } else if (isAtRisk(order.neededBy, order.stage)) {
        response.targetDate = order.neededBy;
        response.message = "We're on track to meet your deadline.";
      }
    }

    return Response.json(response);
  } catch (error) {
    console.error("Error fetching customer status:", error);
    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
