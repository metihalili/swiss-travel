import { useEffect, useState } from "react";
import type { Offer } from "./Offers.types";
import { dateKey } from "../trips/trip";

export function useOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "offline">("loading");

  useEffect(() => {
    let current = true;
    async function load() {
      try {
        const { offersApi } = await import("./offers.api");
        const result = await offersApi.list(true);
        if (!current) return;
        const today = dateKey(new Date());
        setOffers(result.filter(offer =>
          offer.active && offer.title?.trim() && offer.destination?.trim() &&
          (!offer.endDate || offer.endDate >= today) &&
          // Ignore the legacy sample until it's edited or removed in the admin panel.
          !(offer.title === "Jshs" && offer.destination === "Shhshs")
        ));
        setState("ready");
      } catch {
        if (current) setState("offline");
      }
    }
    load();
    return () => { current = false; };
  }, []);

  return { offers, state };
}
