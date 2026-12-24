import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";

export default function PasswordSettings({ recovery = false }: { recovery?: boolean }) {
  const [notice, update] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get("password") || "");
    if (fields.get("repeat") !== password) return update("The passwords don’t match.");
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return update("Unable to update. Sign in again and use a new, unique password.");
      form.reset();
      update("Password updated.");
    } catch { update("Couldn’t connect. Please try again."); }
    finally { setBusy(false); }
  }

  return <details className="desk-card account-security" open={recovery}>
    <summary>Change my password</summary>
    <form onSubmit={save} className="desk-form">
      <div className="pair">
        <label>New password<input type="password" name="password" minLength={recovery ? 8 : 12} autoComplete="new-password" required /></label>
        <label>Repeat password<input type="password" name="repeat" minLength={recovery ? 8 : 12} autoComplete="new-password" required /></label>
      </div>
      <small>Choose a unique password with at least {recovery ? 8 : 12} characters.</small>
      <button className="secondary" disabled={busy}>Update password</button>
      <p role="status">{notice}</p>
    </form>
  </details>;
}
