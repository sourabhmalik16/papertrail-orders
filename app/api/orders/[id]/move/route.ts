import { prisma } from "@/lib/prisma";
import { validateStageTransition, getNextStage } from "@/lib/orderLogic";
import { dateToISO, getToday } from "@/lib/dates";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = parseInt(params.id);
    const { targetStage, changedBy } = await req.json();

    if (!changedBy) {
      return Response.json(
        { error: "changedBy (name) is required" },
        { status: 400 }
      );
    }

    // Fetch the order
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    // Validate transition
    const validation = validateStageTransition(
      order.stage,
      targetStage,
      order.heldFrom
    );
    if (!validation.valid) {
      return Response.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        stage: targetStage,
        stageSince: dateToISO(getToday()),
        heldFrom: null,
        holdReason: null,
      },
    });

    // Record history
    await prisma.history.create({
      data: {
        orderId,
        changeType: "STAGE_CHANGE",
        fromValue: order.stage,
        toValue: targetStage,
        changedBy,
        changedAt: getToday(),
      },
    });

    return Response.json(updatedOrder);
  } catch (error) {
    console.error("Error moving order:", error);
    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
