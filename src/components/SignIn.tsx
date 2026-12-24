import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, Phone, UserRound } from "lucide-react";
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

type Mode = "login" | "register" | "confirm" | "forgot" | "link";

function requestError(code: string | undefined, status: number | undefined, mode: Mode) {
  if (status === 429) return "Too many attempts. Please wait a few minutes before trying again.";
  if (code === "email_address_invalid" || code === "validation_failed") return "Check the email address and try again.";
  if (code === "email_address_not_authorized" || code === "email_send_failed" || code === "unexpected_failure") {
    return "We couldn’t deliver an email to this address. Please contact Swiss Travel for help.";
  }
  if (code === "weak_password") return "Please choose a stronger password with letters, numbers and symbols.";
  if (code === "signup_disabled") return "Registration is currently closed. Please contact Swiss Travel.";
  if (mode === "login") return "Couldn’t sign in. Check your email and Swiss Travel password.";
  if (mode === "register") return "Couldn’t create the account. Check your details, or sign in if you already have an account.";
  return "Couldn’t send the email. Please try again later.";
}

export default function SignIn({ staff = false }: { staff?: boolean }) {
  const { pending, member, available, phones, problem } = useAgency();
  const next = new URLSearchParams(location.search);
  const [mode, setMode] = useState<Mode>(!staff && next.get("signup") === "1" ? "register" : "login");
  const [email, setEmail] = useState("");
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [show, setShow] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const register = mode === "register";
  const credentials = register || mode === "login";
  const path = next.get("tab") === "saved" ? "/account?tab=saved" :
    next.has("new") ? "/account?tab=messages&new=1" : "/account";
  const redirect = location.origin + (staff ? "/admin" : path);

  useEffect(() => {
    const controller = new AbortController();
    fetch(import.meta.env.VITE_SUPABASE_URL + "/auth/v1/settings", {
      headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
      signal: controller.signal,
    }).then(async response => {
      if (!response.ok) return;
      const settings = await response.json();
      if (!controller.signal.aborted) setGoogleEnabled(!!settings.external?.google);
    }).catch(() => { /* Email sign-in works independently of Google. */ });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!cooldown) return;
    const timer = window.setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  function change(target: Mode) {
    setMode(target);
    setStatus("");
    setError("");
    setShow(false);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || (!credentials && cooldown)) return;
    const input = new FormData(e.currentTarget);
    const password = String(input.get("password") || "");
    const address = email.trim();
    setError("");
    setStatus("");
    if (register && password !== input.get("repeat")) {
      setError("The passwords don’t match. Please enter the same password twice.");
      return;
    }
    setBusy(true);
    const emailRedirectTo = location.origin + path;
    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: address, password, options: { emailRedirectTo },
        });
        if (error) throw error;
        if (data.session) setStatus("Opening your account…");
        else {
          change("confirm");
          setCooldown(60);
        }
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password });
        if (error?.code === "email_not_confirmed" && !staff) {
          change("confirm");
          return;
        }
        if (error) throw error;
        setStatus(staff ? "Checking staff access…" : "Opening your account…");
      } else {
        const { error } = mode === "confirm"
          ? await supabase.auth.resend({ type: "signup", email: address, options: { emailRedirectTo } })
          : mode === "forgot"
            ? await supabase.auth.resetPasswordForEmail(address, { redirectTo: location.origin + "/account" })
            : await supabase.auth.signInWithOtp({ email: address, options: { shouldCreateUser: false, emailRedirectTo } });
        if (error) throw error;
        setStatus(mode === "confirm" ? "Check your inbox and spam folder for the new link." :
          "If an account exists for this email, check your inbox for a secure link.");
        setCooldown(60);
      }
    } catch (e) {
      const failure = e as { code?: string; status?: number };
      setError(requestError(failure.code, failure.status, mode));
    } finally { setBusy(false); }
  }

  async function google() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect } });
      if (error) throw error;
    } catch {
      setError("Couldn’t open Google. Sign in with email below.");
      setBusy(false);
    }
  }

  const label = {
    login: "Sign in", register: "Create account", confirm: "Resend confirmation",
    forgot: "Send reset link", link: "Email me a sign-in link",
  }[mode];

  return <div className="access-page">
    <div className="access-panel">
      <div className="access-photo"><img src="/images/alps-wide.webp" alt="" /><span>Swiss Travel · Gostivar</span></div>
      <div className="access-body">
        {staff && <Brand />}
        <span className="eyebrow">{staff ? "Agency workspace" : "My account"}</span>
        <h1>{staff ? "Staff sign in" : register ? "Join Swiss Travel" : mode === "confirm" ? "Check your inbox" :
          mode === "forgot" ? "Reset your password" : "Your travel space"}</h1>
        <p>{staff ? "Manage offers, reply to inquiries and update the website." :
          mode === "confirm" ? <>Open the confirmation link sent to <strong>{email.trim()}</strong>. Return to this tab to finish your question or save your trip. If you already have an account, sign in.</> :
          register ? "Use Gmail or another email address. Choose a new password just for Swiss Travel." :
          credentials ? "Ask our team a question, read replies and keep your favorite offers together." :
          "Enter the email address you use for Swiss Travel."}</p>
        {pending ? <p role="status">Checking your account…</p> : member ?
          <><p>{member.suspended ? "Account access is paused. Please contact our office." : "This account doesn’t have staff access."}</p>
            <SignOut /></> :
          available ? <>
            {!staff && credentials && <div className="access-switch" role="group" aria-label="Choose sign-in or registration">
              <button type="button" disabled={busy} aria-pressed={!register} onClick={() => change("login")}>Sign in</button>
              <button type="button" disabled={busy} aria-pressed={register} onClick={() => change("register")}>Create account</button>
            </div>}
            <form className="desk-form" key={mode} onSubmit={submit}>
              {googleEnabled && credentials && <button type="button" className="secondary" disabled={busy} onClick={google}>
                <UserRound size={18} />Continue with Google</button>}
              {mode !== "confirm" && <label>Email address<input type="email" name="email" autoComplete="username"
                required maxLength={254} placeholder="you@gmail.com" value={email} disabled={busy}
                onChange={e => { setEmail(e.target.value); setError(""); }} /></label>}
              {credentials && <>
                <label>{register ? "Create a password" : "Password"}
                  <span className="password-field">
                    <input type={show ? "text" : "password"} name="password" aria-label={register ? "Create a password" : "Password"} required minLength={register ? 8 : 1}
                      autoComplete={register ? "new-password" : "current-password"} disabled={busy}
                      placeholder={register ? "At least 8 characters" : "Swiss Travel password"} />
                    <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
                      {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </label>
                {register && <label>Confirm password<input name="repeat" type={show ? "text" : "password"} required
                  minLength={8} autoComplete="new-password" disabled={busy} placeholder="Repeat your new password" /></label>}
              </>}
              {error && <p className="auth-error" role="alert">{error}</p>}
              <button className="btn" disabled={busy || (!credentials && cooldown > 0)}>
                {register ? <ArrowRight size={18} /> : credentials ? <KeyRound size={18} /> : <Mail size={18} />}
                {busy ? "Please wait…" : !credentials && cooldown ? label + " (" + cooldown + "s)" : label}
              </button>
              {status || problem ? <p role="status">{status || problem}</p> : null}
              {!staff && <div className="access-links">
                {mode === "login" && <button type="button" className="subtle" disabled={busy} onClick={() => change("forgot")}>Forgot password?</button>}
                {mode === "login" && import.meta.env.VITE_EMAIL_LINKS === "true" && <button type="button" className="subtle" disabled={busy}
                  onClick={() => change("link")}>Use an email link</button>}
                {!credentials && <button type="button" className="subtle" disabled={busy} onClick={() => change("login")}>Back to sign in</button>}
                {mode === "confirm" && <button type="button" className="subtle" disabled={busy} onClick={() => change("register")}>Change email</button>}
              </div>}
            </form>
          </> : <p role="status">{problem || "We couldn’t connect to the account service. Please try again."}</p>}
        {!pending && (!available || error || mode === "confirm") && <a className="text-link" href={call(phones[0])}><Phone size={16} /> {phones[0]}</a>}
        {previewAllowed && !member && <div className="sandbox-info">
          <button className="secondary" onClick={() => enterPreview(staff)}>{staff ? "Open local workspace" : "Preview traveler account"}</button>
          <small>Local preview only. Changes stay in this browser.</small>
        </div>}
        {staff && <Link className="subtle" to="/">Return to website</Link>}
      </div>
    </div>
  </div>;
}
