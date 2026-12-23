import { useEffect, useState } from "react";
import { listCustomers, listMessages, type Customer, type Message } from "../auth/auth.store";

export function conversations(rows: Message[]) {
  const groups = new Map<string, Message[]>();
  for (const row of rows) {
    const key = row.user_id + ":" + row.subject;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  }
  return Array.from(groups, ([key, messages]) => ({ key, messages, last: messages[messages.length - 1] }))
    .sort((a, b) => b.last.created_at.localeCompare(a.last.created_at));
}

export function useInbox(userId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [state, setState] = useState("loading");
  const [revision, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    let busy = false;
    async function load() {
      if (busy || document.hidden) return;
      busy = true;
      try {
        const [rows, people] = await Promise.all([listMessages(userId), userId ? [] : listCustomers()]);
        if (!active) return;
        setMessages(rows);
        setCustomers(people);
        setState("ready");
      } catch { if (active) setState("error"); }
      finally { busy = false; }
    }
    void load();
    const timer = setInterval(load, 12000);
    window.addEventListener("focus", load);
    window.addEventListener("storage", load);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", load);
      window.removeEventListener("storage", load);
    };
  }, [userId, revision]);
  return { customers, threads: conversations(messages), state, reload: () => refresh(n => n + 1) };
}
