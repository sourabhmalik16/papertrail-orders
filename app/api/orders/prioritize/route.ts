import { prisma } from "@/lib/prisma";
import { isLate, isAtRisk, getToday } from "@/lib/dates";

export interface PrioritizedOrder {
  id: number;
  reference: string;
  customerName: string;
  service: string;
  stage: string;
  neededBy: string | null;
  isLate: boolean;
  isAtRisk: boolean;
  priority: number; // 0 = highest
  reason: string;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    // Get all orders that aren't delivered
    const orders = await prisma.order.findMany({
      where: {
        stage: {
          not: "DELIVERED",
        },
      },
    });

    // Add priority scoring
    const scored = orders.map((order) => {
      let priority = 100; // start with low priority
      let reason = "Normal workflow";

      // Late orders: highest priority
      if (order.neededBy && isLate(order.neededBy, order.stage)) {
        priority = 0;
        reason = "LATE - Customer deadline passed";
      }
      // At-risk orders: second priority
      else if (order.neededBy && isAtRisk(order.neededBy, order.stage)) {
        priority = 10;
        reason = "AT RISK - Due within 2 working days";
      }
      // On hold orders: third priority
      else if (order.stage === "ON_HOLD") {
        priority = 20;
        reason = "ON_HOLD - Needs investigation";
      }
      // Orders with deadline (neededBy): fourth priority
      else if (order.neededBy) {
        priority = 50;
        reason = "Has customer deadline";
      }
      // Recently received: lower priority
      else {
        priority = 80;
        reason = "No customer deadline";
      }

      return {
        id: order.id,
        reference: order.reference,
        customerName: order.customerName,
        service: order.service,
        stage: order.stage,
        neededBy: order.neededBy,
        isLate: order.neededBy ? isLate(order.neededBy, order.stage) : false,
        isAtRisk: order.neededBy ? isAtRisk(order.neededBy, order.stage) : false,
        priority,
        reason,
      } as PrioritizedOrder;
    });

    // Sort by priority then by neededBy date
    const sorted = scored.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      if (a.neededBy && b.neededBy) {
        return new Date(a.neededBy).getTime() - new Date(b.neededBy).getTime();
      }
      return 0;
    });

    // Return top N
    const recommended = sorted.slice(0, limit);

    return Response.json({
      recommended,
      total: orders.length,
      fromDelivered: orders.length,
      explanation: `Of ${orders.length} open orders, the top ${recommended.length} to work on are sorted by: (1) Late, (2) At-risk, (3) On-hold, (4) Has deadline, (5) Others. Use this as a starting point.`,
    });
  } catch (error) {
    console.error("Error prioritizing orders:", error);
    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
