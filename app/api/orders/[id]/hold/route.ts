import { prisma } from "@/lib/prisma";
import { canPlaceOnHold, canReleaseFromHold, STAGE_ORDER } from "@/lib/orderLogic";
import { dateToISO, getToday } from "@/lib/dates";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = parseInt(params.id);
    const { action, holdReason, changedBy } = await req.json();

    if (!changedBy) {
      return Response.json(
        { error: "changedBy (name) is required" },
        { status: 400 }
      );
    }

    if (!action || !["hold", "release"].includes(action)) {
      return Response.json(
        { error: "action must be 'hold' or 'release'" },
        { status: 400 }
      );
    }

    // Fetch the order
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    if (action === "hold") {
      if (!canPlaceOnHold(order.stage)) {
        return Response.json(
          { error: "Cannot place delivered order on hold" },
          { status: 400 }
        );
      }

      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          stage: "ON_HOLD",
          stageSince: dateToISO(getToday()),
          heldFrom: order.stage,
          holdReason: holdReason || null,
        },
      });

      await prisma.history.create({
        data: {
          orderId,
          changeType: "HOLD",
          fromValue: order.stage,
          toValue: "ON_HOLD",
          changedBy,
          changedAt: getToday(),
        },
      });

      return Response.json(updatedOrder);
    } else {
      // release
      if (!canReleaseFromHold(order.stage, order.heldFrom)) {
        return Response.json(
          { error: "Order is not on hold or heldFrom is missing" },
          { status: 400 }
        );
      }

      const previousStage = order.heldFrom!;
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          stage: previousStage,
          stageSince: dateToISO(getToday()),
          heldFrom: null,
          holdReason: null,
        },
      });

      await prisma.history.create({
        data: {
          orderId,
          changeType: "RELEASE",
          fromValue: "ON_HOLD",
          toValue: previousStage,
          changedBy,
          changedAt: getToday(),
        },
      });

      return Response.json(updatedOrder);
    }
  } catch (error) {
    console.error("Error updating hold status:", error);
    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
