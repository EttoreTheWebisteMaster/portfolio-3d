import { faq, faqMatchOrder, rob } from "@/content/faq";

/** The interview: suggested questions with pre-written answers (src/content/faq.ts), and a keyword matcher for anything typed. No network. */
export const QUESTIONS: readonly {
  id: string;
  question: string;
  answer: string;
}[] = faq;

/** Each topic, in match order, with its keywords as whole words: "call" never matches "locally", nor "plan" "explain". */
const ORDERED = faqMatchOrder.flatMap(id =>
  faq
    .filter(q => q.id === id)
    .map(q => ({
      q,
      words: q.keywords.map(
        word =>
          new RegExp(
            `(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(s|es|ed|ing)?($|[^a-z0-9])`
          )
      ),
    }))
);

/** The suggestion a typed question is about, if any: the first topic, in match order, with a keyword in it. */
export function match(text: string) {
  const lower = text.toLowerCase();
  return ORDERED.find(t => t.words.some(word => word.test(lower)))?.q ?? null;
}

/** What the robot says to a typed question. */
export const answerFor = (text: string) => match(text)?.answer ?? rob.fallback;

/** How many suggestions show at once. */
export const PICKS = 3;

/** Shared with the 3D robot: when the last question was sent and whether he is answering (nod, head turns to you). Mutated, never React state. */
export const asking = { sentAt: -100, speaking: false };

/** Stamps the moment a question was sent. */
export function markAsked() {
  asking.sentAt = performance.now() / 1000;
}

/** What ROB-092 says first, as he rises into the cut. */
export const GREETING = rob.greeting;

const listeners = new Set<() => void>();
let greeted = false;

/** The chat listens here for the moment he starts to wave. */
export function onGreet(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** He waves and says hello: once per visit, the chat types the greeting. */
export function greet() {
  if (greeted) return;
  greeted = true;
  listeners.forEach(listener => listener());
}
