import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageSquare, Plus, Send } from "lucide-react";
import { sendMessage } from "../features/auth/auth.store";
import { useAgency } from "../features/agency/context";
import type { useInbox } from "../features/agency/inbox";

function timestamp(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

type Props = { inbox: ReturnType<typeof useInbox>; staff?: boolean; start?: string; recipient?: string };
export default function Inbox({ inbox, staff = false, start, recipient }: Props) {
  const { member } = useAgency();
  const { threads, customers, state, reload } = inbox;
  const [selected, select] = useState(start);
  const [query, search] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [draft] = useState(() => start === "new" && !staff ? JSON.parse(sessionStorage.getItem("swiss.draft") || "{}") : {});
  const [subject, setSubject] = useState<string>(draft.subject || "");
  const [drafts, setDrafts] = useState<Record<string, string>>({ new: draft.body || "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const email = (id: string) => customers.find(c => c.user_id === id)?.email || "Traveler";
  const filtered = threads.filter(({ last }) => (!waiting || !last.staff) &&
    (email(last.user_id) + " " + last.subject + " " + last.body).toLowerCase().includes(query.toLowerCase()));
  const thread = selected === "new" ? undefined : selected ? threads.find(t => t.key === selected) : filtered[0];
  const target = staff ? thread?.last.user_id || recipient : member?.user_id;
  const blocked = customers.find(c => c.user_id === target)?.suspended;
  const key = thread?.key || "new";
  const body = drafts[key] || "";
  const title = thread?.last.subject || subject.trim();

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [thread?.last.id]);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!target || (staff && !thread && selected !== "new") || busy || !title || !body.trim()) return;
    setBusy(true);
    setSent(false);
    setError("");
    try {
      const msg = await sendMessage({ user_id: target, subject: title, body: body.trim(), staff });
      setDrafts(prev => ({ ...prev, [key]: "" }));
      if (!staff) sessionStorage.removeItem("swiss.draft");
      setSent(true);
      setSubject("");
      search("");
      setWaiting(false);
      select(msg.user_id + ":" + msg.subject);
      reload();
    } catch { setError("Message couldn’t be sent. Check your connection and account access."); }
    finally { setBusy(false); }
  }
  return <div className="inbox-box">
    <aside>
      {staff ? <>
        <input type="search" placeholder="Search conversations" aria-label="Search conversations" value={query}
          onChange={e => { search(e.target.value); select(undefined); }} />
        <label className="tick"><input type="checkbox" checked={waiting} onChange={e => { setWaiting(e.target.checked); select(undefined); }} />Needs a reply</label>
      </> : <button className="secondary" onClick={() => { setSent(false); select("new"); }}><Plus size={17} /> New question</button>}
      {state === "error" && <button className="subtle" onClick={reload}>Couldn’t sync. Retry</button>}
      {state === "loading" && <p role="status">Loading messages…</p>}
      {!filtered.length && state === "ready" && <p>No conversations here yet.</p>}
      <div className="thread-list">
        {filtered.map(({ key: id, last }) => <button key={id} aria-pressed={id === thread?.key} onClick={() => { setSent(false); select(id); }}>
          <b>{last.subject}</b>{staff && <span>{email(last.user_id)}</span>}
          <span>{last.body}</span>
          <small>{last.staff ? "Replied" : staff ? "Needs reply" : "Sent"} · {timestamp(last.created_at)}</small>
        </button>)}
      </div>
    </aside>
    {!target || (staff && !thread && selected !== "new") ?
      <div className="desk-empty"><MessageSquare /><h3>Your inbox is clear</h3><p>Questions from travelers appear here.</p></div> :
      <div className="conversation">
        <header><b>{thread?.last.subject || "New question"}</b><span>{staff ? email(target) : "Swiss Travel · Gostivar"}</span></header>
        <div className="chat-log" ref={log} role="log" aria-label="Conversation">
          {!thread && <p>{staff ? "Write to this customer in their Swiss Travel inbox." :
            "Ask about a trip or service. Our team will see your account email and reply here."}</p>}
          {thread?.messages.map(m => <div className={m.staff === staff ? "message mine" : "message"} key={m.id}>
            <p>{m.body}</p><small>{m.staff ? "Swiss Travel" : staff ? "Traveler" : "You"} · {timestamp(m.created_at)}</small>
          </div>)}
        </div>
        {blocked ? <p className="status-line">Restore account access before replying.</p> :
          <form className="desk-form" onSubmit={send}>
            {!thread && <input aria-label="Subject" placeholder="Subject or offer name" required maxLength={160} value={subject} onChange={e => setSubject(e.target.value)} />}
            <textarea aria-label="Message" placeholder="Write a message…" rows={3} required maxLength={2400} value={body}
              onFocus={() => { setSent(false); select(key); }} onChange={e => setDrafts({ ...drafts, [key]: e.target.value })} />
            {sent && <small role="status">{staff ? "Reply sent." : "Message sent. Our team will reply in this conversation."}</small>}
            {error && <p role="alert">{error}</p>}
            <div className="between"><small>Leave out IDs, plates and payment details.</small>
              <button className="btn" disabled={busy || !title || !body.trim()}><Send size={16} />{staff ? "Send reply" : "Send message"}</button>
            </div>
          </form>}
      </div>}
  </div>;
}
