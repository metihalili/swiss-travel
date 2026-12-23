import { createContext, useContext } from "react";
import type { Offer } from "../offers/Offers.types";
import type { Destination } from "./destinations";

export const phones = ["+389 70 341 344", "+389 42 313 133"];
export const call = (phone: string) => "tel:" + phone.replaceAll(" ", "");
export const whatsapp = (text: string) => "https://wa.me/38975216775?text=" + encodeURIComponent(text);

export type Search = {
  where: string;
  from: string;
  to: string;
  adults: number;
  children: number;
};

export type Inquiry = {
  place?: Destination;
  showPlan?: boolean;
  offer?: Offer;
  service?: string;
  search?: Search;
};

export const TravelContext = createContext<{
  saved: string[];
  toggle: (id: string) => void;
  inquire: (request: Inquiry) => void;
  contact: () => void;
} | null>(null);

export function useTravel() {
  const value = useContext(TravelContext);
  if (!value) throw new Error("Travel controls require a site layout.");
  return value;
}

export function dateKey(date: Date) {
  const number = (n: number) => String(n).padStart(2, "0");
  return [date.getFullYear(), number(date.getMonth() + 1), number(date.getDate())].join("-");
}

export function displayDate(value: string, year = false) {
  return new Date(value + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: year ? "numeric" : undefined,
  });
}

export function party(adults: number, kids: number) {
  return adults + (adults === 1 ? " adult" : " adults") +
    (kids ? ", " + kids + (kids === 1 ? " child" : " children") : "");
}

export function readSearch(params = new URLSearchParams()): Search {
  const valid = (value: string) => /^\d{4}-\d\d-\d\d$/.test(value)
    && value >= dateKey(new Date()) && dateKey(new Date(value + "T12:00:00")) === value;
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const count = (key: string, fallback: number, min: number) => {
    const n = Number(params.get(key));
    return Number.isInteger(n) && n >= min && n <= 20 ? n : fallback;
  };
  return {
    where: (params.get("where") || "").trim().slice(0, 80),
    from: valid(from) ? from : "",
    to: valid(from) && valid(to) && to >= from ? to : "",
    adults: count("adults", 2, 1),
    children: count("children", 0, 0),
  };
}
