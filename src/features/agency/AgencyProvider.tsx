import { useEffect, useState, type PropsWithChildren } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { getMember, getSaved, localUser, preview, saveItem, type Member } from "../auth/auth.store";
import { defaults, fetchContent } from "./content";
import { AgencyContext } from "./context";

export default function AgencyProvider({ children }: PropsWithChildren) {
  const [content, update] = useState(defaults);
  const [available, setAvailable] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [pending, setPending] = useState(true);
  const [problem, setProblem] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [member, setMember] = useState<Member | null>(null);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let current = true;
    let sequence = 0;
    async function refresh() {
      const attempt = ++sequence;
      const valid = () => current && attempt === sequence;
      try {
        const settings = await fetchContent();
        if (!valid()) return;
        update(settings);
        setAvailable(true);
        const id = preview ? localUser : (await supabase.auth.getSession()).data.session?.user.id;
        const profile = id ? await getMember(id) : null;
        if (!valid()) return;
        if (profile && !profile.suspended) {
          const wanted = sessionStorage.getItem("swiss.save");
          if (wanted) {
            await saveItem(profile.user_id, wanted, true);
            sessionStorage.removeItem("swiss.save");
          }
          const items = await getSaved(profile.user_id);
          if (!valid()) return;
          setSaved(items);
        } else setSaved([]);
        setMember(profile);
        setProblem("");
      } catch {
        if (valid()) {
          setMember(null);
          setSaved([]);
          setProblem("Account services are unavailable. Please contact our Gostivar office.");
        }
      } finally {
        if (valid()) setPending(false);
      }
    }
    const onChange = preview ? null : supabase.auth.onAuthStateChange(event => {
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
      if (event === "SIGNED_OUT") { setRecovering(false); setMember(null); setSaved([]); }
      if (event !== "INITIAL_SESSION") setTimeout(() => { if (current) void refresh(); }, 0);
    });
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      current = false;
      onChange?.data.subscription.unsubscribe();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  async function toggle(id: string) {
    if (!member || member.suspended) {
      sessionStorage.setItem("swiss.save", id);
      navigate("/account?tab=saved");
      return;
    }
    try {
      await saveItem(member.user_id, id, !saved.includes(id));
      setSaved(await getSaved(member.user_id));
    } catch { setNotice("Couldn’t update your favorites. Try signing in again."); }
  }
  function ask(subject = "", body = "") {
    sessionStorage.setItem("swiss.draft", JSON.stringify({ subject: subject.slice(0, 160), body }));
    navigate("/account?tab=messages&new=1");
  }
  return <AgencyContext.Provider value={{ content, update, member, pending, available, recovering, problem, saved, toggle, ask }}>
    {children}
    {notice && <button className="swiss-notice" role="alert" onClick={() => setNotice("")}>{notice} ×</button>}
  </AgencyContext.Provider>;
}
