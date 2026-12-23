import { supabase } from "../../lib/supabase";

export const previewAllowed = import.meta.env.DEV && ["127.0.0.1", "localhost"].includes(location.hostname);
export const preview = previewAllowed && sessionStorage.getItem("swiss.preview");
export const localUser = preview === "staff" ? "manager" : "traveler";

export function enterPreview(staff: boolean) {
  if (!previewAllowed) return;
  sessionStorage.setItem("swiss.preview", staff ? "staff" : "customer");
  location.assign(staff ? "/admin" : "/account" + (location.pathname === "/account" ? location.search : ""));
}

export async function logout() {
  if (preview) sessionStorage.removeItem("swiss.preview");
  else {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
  }
  sessionStorage.removeItem("swiss.draft");
  sessionStorage.removeItem("swiss.save");
  location.assign("/");
}

export function readLocal<T>(key: string, fallback: T): T {
  if (!preview) throw new Error("Local workspace is closed.");
  const item = localStorage.getItem("swiss.preview." + key);
  return item === null ? fallback : JSON.parse(item);
}

export function writeLocal(key: string, value: unknown) {
  if (!preview) throw new Error("Local workspace is closed.");
  localStorage.setItem("swiss.preview." + key, JSON.stringify(value));
}

export type Customer = { user_id: string; email: string; joined_at: string; suspended: boolean };
export type Message = { id: string; user_id: string; subject: string; body: string; staff: boolean; created_at: string };
export type Member = Customer & { admin: boolean };

function localCustomers(): Customer[] {
  return readLocal("customers", ["manager", "traveler"].map(user_id => ({
    user_id, email: user_id + "@example.test", joined_at: new Date().toISOString(), suspended: false,
  })));
}

export async function getMember(userId: string): Promise<Member> {
  if (preview) return { ...localCustomers().find(c => c.user_id === localUser)!, admin: preview === "staff" };
  const [profile, role] = await Promise.all([
    supabase.from("agency_customers").select("*").eq("user_id", userId).single(),
    supabase.from("agency_staff").select("user_id").eq("user_id", userId).maybeSingle(),
  ]);
  if (profile.error || role.error) throw new Error("Could not verify this account.");
  return { ...profile.data, admin: !!role.data };
}

export async function listCustomers(): Promise<Customer[]> {
  if (preview) return localCustomers();
  const { data, error } = await supabase.from("agency_customers").select("*").order("joined_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function suspend(user_id: string, suspended: boolean) {
  if (preview) return writeLocal("customers", localCustomers().map(c => c.user_id === user_id ? { ...c, suspended } : c));
  const { error } = await supabase.from("agency_customers").update({ suspended }).eq("user_id", user_id).select().single();
  if (error) throw error;
}

export async function listMessages(userId?: string): Promise<Message[]> {
  if (preview) return readLocal<Message[]>("messages", []).filter(m => !userId || m.user_id === userId);
  const rows: Message[] = [];
  // Use stable pagination so long conversations still include their latest replies.
  for (;;) {
    const query = supabase.from("agency_messages").select("*").order("created_at").order("id").range(rows.length, rows.length + 499);
    if (userId) query.eq("user_id", userId);
    const { data, error } = await query;
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}

export async function sendMessage(input: Pick<Message, "user_id" | "subject" | "body" | "staff">): Promise<Message> {
  if (preview) {
    if (localCustomers().find(c => c.user_id === input.user_id)?.suspended) throw new Error("Suspended");
    const row = { ...input, created_at: new Date().toISOString(), id: crypto.randomUUID() };
    writeLocal("messages", [...await listMessages(), row]);
    return row;
  }
  const { data, error } = await supabase.from("agency_messages").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function getSaved(user_id: string): Promise<string[]> {
  if (preview) return readLocal("saved." + user_id, []);
  const { data, error } = await supabase.from("agency_saved").select("item").eq("user_id", user_id);
  if (error) throw error;
  return data.map(row => row.item);
}

export async function saveItem(user_id: string, item: string, add: boolean) {
  if (preview) {
    const ids = (await getSaved(user_id)).filter(id => id !== item);
    return writeLocal("saved." + user_id, add ? [...ids, item] : ids);
  }
  const table = supabase.from("agency_saved");
  const { error } = add ? await table.insert({ user_id, item }) :
    await table.delete().eq("user_id", user_id).eq("item", item);
  if (error && error.code !== "23505") throw error;
}
