import { prisma } from "@/lib/prisma";
import { isLate, isAtRisk } from "@/lib/dates";

export interface OrderWithStatus {
  id: number;
  reference: string;
  customerName: string;
  email: string;
  service: string;
  receivedOn: string;
  stage: string;
  stageSince: string;
  neededBy: string | null;
  heldFrom: string | null;
  holdReason: string | null;
  isLate: boolean;
  isAtRisk: boolean;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const statusFilter = searchParams.get("status");

    let where: any = {};

    if (stage && stage !== "ALL") {
      where.stage = stage;
    }

    const orders = await prisma.order.findMany({ where });

    // Add computed status
    let enrichedOrders: OrderWithStatus[] = orders.map((order) => ({
      ...order,
      isLate: order.neededBy ? isLate(order.neededBy, order.stage) : false,
      isAtRisk: order.neededBy ? isAtRisk(order.neededBy, order.stage) : false,
    }));

    // Filter by status
    if (statusFilter === "late") {
      enrichedOrders = enrichedOrders.filter((o) => o.isLate);
    } else if (statusFilter === "at-risk") {
      enrichedOrders = enrichedOrders.filter((o) => o.isAtRisk);
    } else if (statusFilter === "healthy") {
      enrichedOrders = enrichedOrders.filter((o) => !o.isLate && !o.isAtRisk);
    }

    return Response.json(enrichedOrders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
