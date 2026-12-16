"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  userId: string;
  firstName: string;
  lastName: string;
  className: string;
  bestWpm: number;
  stableWpm: number;
  verifiedWpm: number;
};

export function VerifyTypingRecordForm({ userId, firstName, lastName, className, bestWpm, stableWpm, verifiedWpm }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/progress/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ userId, wpm: Number(form.get("wpm")), duration: Number(form.get("duration")), language: form.get("language"), difficulty: form.get("difficulty"), notes: form.get("notes") }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Не удалось сохранить проверку.");
      setMessage({ type: "success", text: "Результат подтверждён" });
      router.refresh();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Не удалось сохранить проверку." });
    } finally {
      setPending(false);
    }
  }

  return <form onSubmit={submit} className="data-card p-5">
    <div className="flex items-start justify-between gap-4"><div><div className="font-semibold">{firstName} {lastName}</div><div className="mt-1 text-[10px] text-nova-muted">{className} · рекорд {bestWpm} · стабильная {stableWpm}</div></div>{verifiedWpm > 0 && <span className="nova-badge inline-flex items-center gap-1"><CheckCircle2 size={11} /> {verifiedWpm} WPM</span>}</div>
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"><label className="text-[9px] uppercase tracking-wider text-nova-muted">WPM<input name="wpm" type="number" min="1" max="250" required defaultValue={Math.round(stableWpm || bestWpm)} className="nova-input mt-1 !min-h-10" /></label><label className="text-[9px] uppercase tracking-wider text-nova-muted">Секунды<input name="duration" type="number" min="15" max="900" required defaultValue="60" className="nova-input mt-1 !min-h-10" /></label><label className="text-[9px] uppercase tracking-wider text-nova-muted">Язык<select name="language" className="nova-input mt-1 !min-h-10"><option value="en">EN</option><option value="ru">RU</option></select></label><label className="text-[9px] uppercase tracking-wider text-nova-muted">Сложность<select name="difficulty" className="nova-input mt-1 !min-h-10"><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label></div>
    <div className="mt-3 flex gap-2"><input name="notes" placeholder="Комментарий к проверке" className="nova-input !min-h-10 flex-1" /><button type="submit" disabled={pending} className="nova-button !min-h-10 disabled:cursor-wait disabled:opacity-60">{pending ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />} {pending ? "Сохраняем…" : "Подтвердить"}</button></div>
    {message && <p role="status" className={`mt-2 text-xs ${message.type === "success" ? "text-emerald-300" : "text-red-300"}`}>{message.text}</p>}
  </form>;
}
