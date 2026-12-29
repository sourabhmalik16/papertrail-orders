import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = parseInt(params.id);

    // Verify order exists
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    // Get all history for this order
    const history = await prisma.history.findMany({
      where: { orderId },
      orderBy: { changedAt: "asc" },
    });

    return Response.json(history);
  } catch (error) {
    console.error("Error fetching order history:", error);
    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
