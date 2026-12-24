import { createContext, useContext } from "react";
import type { Member } from "../auth/auth.store";
import type { Content } from "./content";

export const AgencyContext = createContext<{
  member: Member | null;
  pending: boolean;
  available: boolean;
  recovering: boolean;
  problem: string;
  saved: string[];
  toggle: (id: string) => void;
  ask: (subject?: string, body?: string) => void;
  content: Content;
  update: (value: Content) => void;
} | null>(null);

export function useAgency() {
  const state = useContext(AgencyContext)!;
  const { mobile, office, whatsappNumber, instagram } = state.content;
  return { ...state, phones: [mobile, office].filter(Boolean),
    whatsapp: (message: string) => "https://wa.me/" + whatsappNumber.replace(/\D/g, "") + "?text=" + encodeURIComponent(message),
    social: "https://www.instagram.com/" + instagram + "/",
  };
}
