"use client";

import { useEffect, useRef, useState } from "react";

import Button from "@/components/ui/Button";
import { identity, ui } from "@/content/copy";

const { email, linkedin, github } = identity;
const t = ui.contact;

const RESET_MS = 5000;

/** The three actions. Email opens the mail app; the key keeps its label, and a line below says where the mail is going. */
export default function ContactActions() {
  const [sent, setSent] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const send = () => {
    setSent(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSent(false), RESET_MS);
  };

  return (
    <div className="contact-actions">
      <div className="contact-buttons">
        <Button size="xl" href={`mailto:${email}`} onClick={send}>
          {t.email}
        </Button>
        <Button size="xl" variant="secondary" href={linkedin} external>
          {t.linkedin}
        </Button>
        <Button size="xl" variant="secondary" href={github} external>
          {t.github}
        </Button>
      </div>
      <p role="status" data-on={sent} className="contact-status">
        {sent && t.opening(email)}
      </p>
    </div>
  );
}
