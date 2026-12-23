import { supabase } from "../../lib/supabase";
import { preview, readLocal, writeLocal } from "../auth/auth.store";
import type { Offer } from "./Offers.types";

export const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Skopje" }).format(new Date());
export function status(offer: Offer, day = today()) {
  if (!offer.active || !offer.title?.trim() || !offer.destination?.trim() ||
    (offer.title === "Jshs" && offer.destination === "Shhshs")) return "Draft";
  if (offer.endDate && offer.endDate < day) return "Expired";
  if (offer.publishOn && offer.publishOn > day) return "Scheduled";
  return "Live";
}

export function live(offers: Offer[]) {
  const day = today();
  return offers.filter(o => status(o, day) === "Live").sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
}

export const offersApi = {
  async list(activeOnly = false): Promise<Offer[]> {
    if (preview) {
      const rows = readLocal<Offer[]>("offers", []);
      return activeOnly ? live(rows) : rows;
    }
    const query = supabase.from("offers").select("*").order("created_at", { ascending: false });
    if (activeOnly) query.eq("active", true);
    const { data, error } = await query;
    if (error) throw error;
    const rows = data.map(o => ({
      id: String(o.id), title: o.title, destination: o.destination, priceFrom: Number(o.price_from),
      currency: o.currency, category: o.category, imageUrl: o.image_url, startDate: o.start_date,
      endDate: o.end_date, publishOn: o.publish_on, active: o.active, featured: o.featured,
      includes: Array.isArray(o.includes) ? o.includes : [], createdAt: o.created_at,
    }));
    return activeOnly ? live(rows) : rows;
  },

  async save(o: Offer) {
    if (preview) {
      const rows = readLocal<Offer[]>("offers", []);
      return writeLocal("offers", o.id ? rows.map(item => item.id === o.id ? o : item) :
        [{ ...o, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...rows]);
    }
    const payload = {
      title: o.title, destination: o.destination, price_from: o.priceFrom, currency: o.currency,
      category: o.category, image_url: o.imageUrl || null, start_date: o.startDate || null,
      end_date: o.endDate || null, publish_on: o.publishOn || null, active: o.active,
      includes: o.includes || [], featured: !!o.featured,
    };
    const table = supabase.from("offers");
    const request = o.id ? table.update(payload).eq("id", o.id) : table.insert(payload);
    const { error } = await request.select("id").single();
    if (error) throw error;
  },

  async remove(id: string) {
    if (preview) return writeLocal("offers", readLocal<Offer[]>("offers", []).filter(o => o.id !== id));
    const { error } = await supabase.from("offers").delete().eq("id", id).select("id").single();
    if (error) throw error;
  },
};
