import { errorResponse, readJson } from "@/lib/api";
import { db } from "@/lib/db";
import { moveOrder, parseMove } from "@/lib/moves";

type Context = { params: Promise<{ reference: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    const { reference } = await params;
    const move = parseMove(await readJson(request));
    const order = await moveOrder(db, reference, move);
    return Response.json({ reference: order.reference, stage: order.stage });
  } catch (error) {
    return errorResponse(error);
  }
}
