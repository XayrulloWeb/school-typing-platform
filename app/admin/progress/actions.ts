"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/admin";
import { verifyTypingRecordData, type VerifyTypingRecordInput } from "@/lib/verified-typing";

export async function verifyTypingRecord(userId: string, formData: FormData) {
  const session = await requireSuperAdmin();
  if (!session) return;
  const input: VerifyTypingRecordInput = { userId, wpm: formData.get("wpm"), duration: formData.get("duration"), language: formData.get("language"), difficulty: formData.get("difficulty"), notes: formData.get("notes") };
  await verifyTypingRecordData(session, input);
  revalidatePath("/admin/progress");
  revalidatePath(`/admin/students/${userId}`);
  revalidatePath("/records");
  revalidatePath("/profile");
  revalidatePath("/games");
  revalidatePath("/games/shop");
}
