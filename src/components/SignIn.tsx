import { useState, type FormEvent } from "react";
import { KeyRound, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAgency } from "../features/agency/context";
import { enterPreview, logout, previewAllowed } from "../features/auth/auth.store";
import { call } from "../features/trips/trip";
import Brand from "./layout/Brand";

export function SignOut() {
  const [error, setError] = useState(false);
  return <button className="subtle" onClick={() => logout().catch(() => setError(true))}>{error ? "Retry sign out" : "Sign out"}</button>;
}

export default function SignIn({ staff = false }: { staff?: boolean }) {
  const { pending, member, available, phones, problem } = useAgency();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const next = new URLSearchParams(location.search);
  const path = next.get("tab") === "saved" ? "/account?tab=saved" :
    next.has("new") ? "/account?tab=messages&new=1" : "/account";
  const redirect = location.origin + (staff ? "/admin" : path);

  async function login(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(), options: { shouldCreateUser: !staff, emailRedirectTo: redirect },
    });
    setStatus(error ? "Unable to request a sign-in link. Check the address and try again later." :
      "Check your email for a secure sign-in link. Open it in this browser to continue.");
    setBusy(false);
  }

  async function google() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect } });
    if (error) { setStatus("Google sign-in is unavailable. Use your email instead."); setBusy(false); }
  }

  return <div className="access-page">
    <div className="access-panel">
      <div className="access-photo"><img src="/images/alps-wide.webp" alt="" /><span>Swiss Travel · Gostivar</span></div>
      <div className="access-body">
        {staff && <Brand />}
        <span className="eyebrow">{staff ? "Agency workspace" : "My account"}</span>
        <h1>{staff ? "Staff sign in" : "Your travel space"}</h1>
        <p>{staff ? "Manage offers, reply to inquiries and update the website." : "Sign in to save offers, ask questions and read replies from our Gostivar team."}</p>
        {pending ? <p role="status">Checking your account…</p> : member ?
          <><p>{member.suspended ? "Account access is paused. Please contact our office." : "This account doesn’t have staff access."}</p>
            <SignOut /></> :
          available ? <form className="desk-form" onSubmit={login}>
            {import.meta.env.VITE_GOOGLE_LOGIN === "true" && <button type="button" className="secondary" disabled={busy} onClick={google}>
              <KeyRound size={18} />Continue with Google</button>}
            <label>Email address<input type="email" required value={email} autoComplete="email" placeholder="you@example.com" onChange={e => setEmail(e.target.value)} /></label>
            <button className="btn" disabled={busy}><Mail size={18} />Email me a sign-in link</button>
            <small>Sign in without a password.{!staff && " Your first sign-in creates your account."}</small>
            <p role="status">{status || problem}</p>
          </form> : <p role="status">{staff ? "Staff access needs the one-time Supabase setup. See ADMIN.md in the project." : problem}</p>}
        {!pending && !available && <a className="text-link" href={call(phones[0])}><Phone size={16} /> {phones[0]}</a>}
        {previewAllowed && !member && <div className="sandbox-info">
          <button className="secondary" onClick={() => enterPreview(staff)}>{staff ? "Open local workspace" : "Preview traveler account"}</button>
          <small>Local preview only. Changes stay in this browser.</small>
        </div>}
        {staff && <Link className="subtle" to="/">Return to website</Link>}
      </div>
    </div>
  </div>;
}
