"use client";

import { Input } from "@headlessui/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import Button from "@/components/ui/Button";
import { askedToday, askRob, CAP } from "@/lib/askRob";
import { asking, GREETING, markAsked, match, onGreet } from "@/lib/interview";
import { type Line, turnsOf } from "@/lib/chatTurns";
import { play } from "@/lib/sound";
import { usePicks } from "@/lib/usePicks";

import ChatJump from "./ChatJump";
import { ui } from "@/content/copy";
import { rob } from "@/content/faq";

const noop = () => () => {};

/** Characters per second a line types on at. */
const SPEED = 40;

/** The interview: one message at a time (a question and its answer, typed on in place, never bubbles), the question field, and three suggestions that change as they are used. */
export default function AboutAsk() {
  const [value, setValue] = useState("");
  const [log, setLog] = useState<Line[]>([]);
  const [reply, setReply] = useState("");
  const [shown, setShown] = useState(0);
  const { picks, leaving, retire } = usePicks();
  /** Waiting for Gemini: a caret holds the answer's place. */
  const [thinking, setThinking] = useState(false);
  /** The question field: it fades out once no typed questions are left today; the suggestions stay. */
  const [field, setField] = useState<"open" | "leaving" | "gone">("open");
  const ask = useRef<AbortController>(null);
  const input = useRef<HTMLInputElement>(null);
  const pickList = useRef<HTMLUListElement>(null);
  /** Scrolled up from the newest message: the round button to go back down shows. */
  const [away, setAway] = useState(false);
  const timer = useRef<number>(0);
  const chat = useRef<HTMLDivElement>(null);
  /** The visitor scrolled up while an answer types: the chat stops following it until they are back at its end. */
  const held = useRef(false);
  const lastTop = useRef(0);

  // He says hello as he rises into the cut.
  useEffect(() => onGreet(() => setReply(GREETING)), []);
  useEffect(() => () => ask.current?.abort(), []);
  /** Used up on an earlier visit today; the server cannot know, so it renders the field. */
  const spentBefore = useSyncExternalStore(
    noop,
    () => askedToday() >= CAP,
    () => false
  );

  const lines: Line[] = reply
    ? [...log, { from: "rob", text: reply.slice(0, shown), live: true }]
    : thinking
      ? [...log, { from: "rob", text: "", live: true }]
      : log;
  const turns = turnsOf(lines);
  const last = turns.length - 1;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** The newest message's top edge in the chat's scroll. */
  const newest = () => chat.current?.children[last] as HTMLElement | undefined;
  const scrollToNewest = () =>
    chat.current?.scrollTo({
      top: newest()?.offsetTop ?? 0,
      behavior: reduced() ? "auto" : "smooth",
    });

  // The chat fades at an edge only while there is more text past it, and the round button shows once the newest message is out of reach.
  const sync = () => {
    const el = chat.current;
    if (!el) return;
    const below = Math.max(el.scrollHeight - el.scrollTop - el.clientHeight, 0);
    const top = newest()?.offsetTop ?? 0;
    // Resting on the newest message, nothing is cut off at the top: the fade grows as the chat moves away from it.
    const above = el.scrollTop > 0 ? Math.abs(top - el.scrollTop) : 0;
    el.style.setProperty("--fade-top", `${Math.min(above, 28)}px`);
    el.style.setProperty("--fade-bottom", `${Math.min(below, 28)}px`);
    setAway(top - el.scrollTop > 24);
    // Following only ever scrolls down: any move up is the visitor's.
    if (el.scrollTop < lastTop.current - 1) held.current = true;
    else if (below <= 4) held.current = false;
    lastTop.current = el.scrollTop;
  };
  // A new message goes up and fills the chat; the earlier ones are above it.
  useLayoutEffect(() => {
    held.current = false;
    if (last > 0) scrollToNewest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last]);
  // An answer taller than the box: as it types on, the chat follows its last line, unless the visitor has scrolled up.
  const follow = () => {
    const el = chat.current;
    const turn = newest();
    const answer = turn?.querySelector<HTMLElement>(".chat-answer");
    if (!el || !turn || !answer || !reply || away || held.current) return;
    const end = answer.offsetTop + answer.offsetHeight - el.clientHeight;
    if (end > el.scrollTop)
      el.scrollTo({
        top: Math.max(turn.offsetTop, end),
        behavior: reduced() ? "auto" : "smooth",
      });
  };
  // Measured when the messages change, not on every typed letter (a forced layout per frame stutters the greeting).
  useLayoutEffect(() => {
    follow();
    sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last, Math.floor(shown / 16)]);

  useEffect(() => {
    if (!reply) return;
    const start = performance.now();
    asking.speaking = true;
    let said = 0;
    const tick = () => {
      const n = Math.min(
        reply.length,
        Math.floor(((performance.now() - start) / 1000) * SPEED)
      );
      // He babbles a robot syllable on most words as they type on.
      if (/\s/.test(reply.slice(said, n)) && Math.random() < 0.7) play("chirp");
      said = n;
      setShown(n);
      if (n < reply.length) {
        timer.current = requestAnimationFrame(tick);
        return;
      }
      // Done: the line joins the conversation.
      asking.speaking = false;
      setLog(lines => [...lines, { from: "rob", text: reply }]);
      setReply("");
      setShown(0);
    };
    timer.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(timer.current);
      asking.speaking = false;
    };
  }, [reply]);

  /** The question joins the conversation; one asked mid-answer finishes that answer first. */
  const post = (question: string, id?: string) => {
    markAsked();
    play("pop");
    setLog(lines => [
      ...lines,
      ...(reply ? [{ from: "rob" as const, text: reply }] : []),
      { from: "you", text: question },
    ]);
    setShown(0);
    setReply("");
    if (id) retire(id);
  };

  const send = (question: string, answer: string, id?: string) => {
    if (thinking) return;
    post(question, id);
    setReply(answer);
  };

  /** No typed questions left: the field fades out, and focus moves to the suggestions if it was in the field. */
  const close = () => {
    if (document.activeElement === input.current)
      pickList.current?.querySelector("button")?.focus();
    setField(reduced() ? "gone" : "leaving");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = value.trim();
    if (!text || thinking || field !== "open") return;
    const history = reply
      ? [...log, { from: "rob" as const, text: reply }]
      : log;
    setValue("");
    post(text, match(text)?.id);
    setThinking(true);
    ask.current = new AbortController();
    const result = await askRob(text, history, ask.current.signal);
    if (!result) return;
    setThinking(false);
    setReply(result.answer);
    if (result.failed) setValue(text);
    if (result.spent) close();
  };

  return (
    <>
      <div data-fx="item" data-depth="0.35" className="fx chat-wrap">
        <div
          ref={chat}
          onScroll={sync}
          className="chat"
          role="log"
          aria-live="polite"
        >
          {turns.map((t, n) => (
            <section key={n} className="chat-turn">
              <p className="chat-meta">
                <span>{t.question ? ui.about.you : rob.speaker}</span>
                {t.question ?? rob.firstMeta}
              </p>
              {t.answer && (
                <p className="chat-answer">
                  {t.answer.text}
                  {t.answer.live && <span className="ask-caret" aria-hidden />}
                </p>
              )}
            </section>
          ))}
        </div>
        <ChatJump show={away} onJump={scrollToNewest} />
      </div>

      {/* Chrome on iOS tags forms and fields before React hydrates: not a real mismatch. */}
      {(field === "leaving" || (field === "open" && !spentBefore)) && (
        <form
          suppressHydrationWarning
          onSubmit={submit}
          onAnimationEnd={e => e.target === e.currentTarget && setField("gone")}
          data-leaving={field === "leaving" || undefined}
          data-fx="item"
          data-depth="0.2"
          className="ask-line fx"
        >
          <Input
            ref={input}
            suppressHydrationWarning
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={ui.about.placeholder}
            aria-label={ui.about.field}
            autoComplete="off"
            maxLength={120}
            className="ask-input"
          />
          <Button type="submit" variant="key" arrow aria-label={ui.about.send}>
            {ui.about.ask}
          </Button>
        </form>
      )}

      <ul
        ref={pickList}
        data-fx="stack"
        data-depth="0.12"
        className="fx ask-picks"
        aria-label={ui.about.picks}
      >
        {/* A slot keeps its element (the page transition animates it); only the button inside is new. */}
        {picks.map((q, i) => (
          <li key={i}>
            <button
              key={q.id}
              type="button"
              className="ask-pick"
              data-leaving={leaving.includes(i) || undefined}
              onClick={() => send(q.question, q.answer, q.id)}
            >
              {q.question}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
