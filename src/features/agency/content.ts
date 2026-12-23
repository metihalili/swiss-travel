import { destinations } from "../trips/destinations";
import { itinerary } from "../trips/itineraries";

import { BedDouble, CarFront, Headphones, Palmtree, PlaneTakeoff, ShieldCheck } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { preview, readLocal, writeLocal } from "../auth/auth.store";

export const serviceIcons = {
  holiday: Palmtree, flight: PlaneTakeoff, hotel: BedDouble, help: Headphones, registration: CarFront, insurance: ShieldCheck,
};
export type Service = { id: keyof typeof serviceIcons; label: string; description: string; enabled: boolean };
export const defaults = {
  firstSlide: "amalfi", featuredGuide: "rome",
  popular: ["santorini", "dubai", "maldives", "alps"],
  guides: destinations.map(place => ({ ...place, days: itinerary(place) })),
  reviews: [] as { name: string; city: string; text: string }[],
  mobile: "+389 70 341 344", office: "+389 42 313 133", whatsappNumber: "38975216775",
  address: "Gostivar, North Macedonia", hours: "", instagram: "swisstravel23",
  headline: "Your next escape", accent: "starts here.",
  intro: "Handpicked holidays, flights and hotels, planned around you by our team in Gostivar.",
  services: [
    { id: "holiday", label: "Holiday packages", description: "Combine flights, accommodation and transfers in one request.", enabled: true },
    { id: "flight", label: "Flights", description: "Compare fares and routes for a one-way or return journey.", enabled: true },
    { id: "hotel", label: "Hotel stays", description: "Find a hotel to match your location, meals and room preferences.", enabled: true },
    { id: "help", label: "Travel assistance", description: "Ask about a booking, a change of dates or travel documents.", enabled: true },
    { id: "registration", label: "Car registration", description: "Ask our Gostivar office about a first registration or renewal.", enabled: true },
    { id: "insurance", label: "Car insurance", description: "Ask about cover for your vehicle or an upcoming renewal.", enabled: true },
  ] as Service[],
  resorts: [
    { id: "antalya", city: "Antalya, Türkiye", hotel: "Trendy Lara", text: "Ultra all-inclusive stay with flights and airport transfers", post: "DKEZddYNaJV", enabled: true },
    { id: "bodrum", city: "Bodrum, Türkiye", hotel: "Kefaluka Resort", text: "Ultra all-inclusive beach break with return transfers", post: "DJHyWk6taXN", enabled: true },
    { id: "hurghada", city: "Hurghada, Egypt", hotel: "Jasmine Palace Resort & Spa", text: "All-inclusive Red Sea holiday with flights from Skopje", post: "DJKVkndNTLS", enabled: true },
  ],
  questions: [
    ["How can I check the price of an offer?", "Choose an offer and send us your dates and group size. We’ll check availability and the total price before you book."],
    ["Can I ask for a quote without fixed dates?", "Yes. Leave the dates blank and tell us which month or weeks work for you. For flights, include any airports you’re happy to use."],
    ["How do I ask about car registration or insurance?", "Choose the vehicle service you need and include the make, model and whether it’s a renewal. Leave out ID numbers, plates and document photos."],
    ["Where will I see the reply?", "Open My account and choose Messages to read and reply to website inquiries. If you sent your request through WhatsApp, check that conversation instead."],
    ["Can you help with an existing booking?", "Choose Travel assistance and describe the change you need. Keep passport numbers, payment details and other sensitive information out of the request."],
  ],
};
export type Content = typeof defaults;

export async function fetchContent(): Promise<Content> {
  if (preview) return readLocal("content", defaults);
  const { data, error } = await supabase.from("agency_settings").select("content").eq("id", 1).single();
  if (error) throw error;
  return { ...defaults, ...data.content };
}

export async function saveContent(content: Content) {
  if (preview) return writeLocal("content", content);
  const { error } = await supabase.from("agency_settings").update({ content }).eq("id", 1).select().single();
  if (error) throw error;
}
