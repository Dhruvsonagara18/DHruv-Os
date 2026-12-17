import { NextResponse, type NextRequest } from "next/server";
import { guardAdminMutation, guardAdminRead } from "@/lib/auth/admin-guard";
import { safeApiError } from "@/lib/utils/safe-error";
import { messageStatusSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { error, prisma } = await guardAdminRead();
  if (error) return error;
  if (!prisma) return NextResponse.json({ dbConnected: false, items: [] });

  const items = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ dbConnected: true, items });
}

export async function PATCH(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = messageStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid message id and status are required." },
      { status: 400 }
    );
  }

  try {
    const item = await prisma.contactMessage.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ ok: true, item });
  } catch (err) {
    return safeApiError(err, "Unable to update message status.");
  }
}

export async function DELETE(request: NextRequest) {
  const { error, prisma } = await guardAdminMutation(request);
  if (error) return error;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing message id." }, { status: 400 });
  }

  try {
    await prisma.contactMessage.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return safeApiError(err, "Unable to delete message.");
  }
}
