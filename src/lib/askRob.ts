import { rob } from "@/content/faq";
import type { Line } from "@/lib/chatTurns";

/** Typed questions a visitor gets per day, so one visit cannot spend the whole Gemini quota. */
export const CAP = 10;

// shortcut: kept in the browser only, so clearing storage resets it; move to a per-IP store if the quota gets abused.
const key = () => `rob-asked-${new Date().toISOString().slice(0, 10)}`;

/** Typed questions asked today; storage blocked counts as none. */
export function askedToday() {
  try {
    return Number(localStorage.getItem(key())) || 0;
  } catch {
    return 0;
  }
}

function setAsked(n: number) {
  try {
    localStorage.setItem(key(), String(n));
  } catch {}
}

/**
 * ROB-092 answers a typed question with Gemini. `spent`: no typed questions left today (the visitor's cap or the site's quota).
 * `failed`: Gemini could not answer (offline, busy, down); ROB says so and the question can be sent again. Null when aborted.
 */
export async function askRob(
  question: string,
  history: Line[],
  signal: AbortSignal
): Promise<{ answer: string; spent?: boolean; failed?: boolean } | null> {
  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        history: history.map(({ from, text }) => ({ from, text })),
      }),
      signal,
    });
    if (res.status === 429) {
      setAsked(CAP);
      return { answer: rob.spent, spent: true };
    }
    if (!res.ok) return { answer: rob.offline, failed: true };
    const { answer } = (await res.json()) as { answer: string };
    const asked = askedToday() + 1;
    setAsked(asked);
    return asked >= CAP
      ? { answer: `${answer} ${rob.capped}`, spent: true }
      : { answer };
  } catch {
    return signal.aborted ? null : { answer: rob.offline, failed: true };
  }
}
