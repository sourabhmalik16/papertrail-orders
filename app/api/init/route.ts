import { prisma } from "@/lib/prisma";
import { getDueDate, dateToISO } from "@/lib/dates";
import { SERVICE_TARGETS } from "@/lib/orderLogic";
import ordersData from "@/orders.json";

export async function POST(req: Request) {
  try {
    // Clear existing data
    await prisma.history.deleteMany({});
    await prisma.order.deleteMany({});

    // Load sample data
    for (const order of ordersData) {
      // Normalize email
      const normalizedEmail = order.email.trim().toLowerCase();

      const service = order.service as keyof typeof SERVICE_TARGETS;
      const targetDays = SERVICE_TARGETS[service] || 10;
      const dueDate = order.neededBy || getDueDate(order.receivedOn, targetDays);

      await prisma.order.create({
        data: {
          reference: order.reference,
          customerName: order.customerName,
          email: normalizedEmail,
          service: order.service,
          receivedOn: order.receivedOn,
          stage: order.stage,
          stageSince: order.stageSince,
          neededBy: dueDate,
          heldFrom: order.heldFrom,
          holdReason: order.holdReason,
        },
      });
    }

    return Response.json(
      { success: true, message: `Loaded ${ordersData.length} orders` },
      { status: 200 }
    );
  } catch (error) {
    console.error("Init error:", error);
    return Response.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
