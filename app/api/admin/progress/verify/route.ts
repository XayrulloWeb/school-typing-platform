import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin";
import { verifyTypingRecordData, VerifyTypingRecordError, type VerifyTypingRecordInput } from "@/lib/verified-typing";

export async function POST(request: Request) {
  const session = await requireSuperAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Некорректные данные." }, { status: 400 });

  try {
    const result = await verifyTypingRecordData(session, body as VerifyTypingRecordInput);
    revalidatePath("/admin/progress");
    revalidatePath(`/admin/students/${result.userId}`);
    revalidatePath("/records");
    revalidatePath("/profile");
    revalidatePath("/games");
    revalidatePath("/games/shop");
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof VerifyTypingRecordError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Verify typing record error:", error);
    return NextResponse.json({ error: "Не удалось сохранить проверку. Попробуйте ещё раз." }, { status: 500 });
  }
}
