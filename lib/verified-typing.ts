import "server-only";

import { adminActivity } from "@/lib/activity";
import { requireSuperAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { syncStudentProgress } from "@/lib/student-progress";

export type VerifyTypingRecordInput = {
  userId?: unknown;
  wpm?: unknown;
  duration?: unknown;
  language?: unknown;
  difficulty?: unknown;
  notes?: unknown;
};

type SuperAdminSession = NonNullable<Awaited<ReturnType<typeof requireSuperAdmin>>>;

export class VerifyTypingRecordError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
    this.name = "VerifyTypingRecordError";
  }
}

export async function verifyTypingRecordData(session: SuperAdminSession, input: VerifyTypingRecordInput) {
  const userId = typeof input.userId === "string" ? input.userId : "";
  const wpm = Math.round(Number(input.wpm));
  const duration = Math.round(Number(input.duration));
  const language = typeof input.language === "string" ? input.language : "";
  const difficulty = typeof input.difficulty === "string" ? input.difficulty : "";
  const notes = typeof input.notes === "string" ? input.notes.trim().slice(0, 500) : "";
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !Number.isFinite(wpm) || wpm < 1 || wpm > 250 || !Number.isFinite(duration) || duration < 15 || duration > 900) throw new VerifyTypingRecordError("Проверьте WPM и длительность теста.");
  if (!["ru", "en"].includes(language) || !["easy", "medium", "hard"].includes(difficulty)) throw new VerifyTypingRecordError("Выберите корректный язык и сложность.");
  const student = await prisma.user.findFirst({ where: { id: userId, role: "STUDENT" }, select: { id: true, username: true, firstName: true, lastName: true } });
  if (!student) throw new VerifyTypingRecordError("Ученик не найден.", 404);
  await prisma.$transaction(async (transaction) => {
    const record = await transaction.verifiedTypingRecord.create({ data: { userId, wpm, duration, language, difficulty, notes: notes || null, verifiedById: session.user.id, verifiedByUsername: session.user.username } });
    await transaction.adminActivity.create({ data: adminActivity(session.user, { action: "progress.record_verified", entityType: "verifiedTypingRecord", entityId: record.id, description: `Подтвердил ${wpm} WPM ученику ${student.username} (${language.toUpperCase()} · ${difficulty} · ${duration} сек.).`, metadata: { studentId: userId, wpm, duration, language, difficulty } }) });
  });
  await syncStudentProgress(userId);
  return { userId };
}
