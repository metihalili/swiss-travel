import { useEffect, useState } from "react";
import type { Offer } from "./Offers.types";
import { offersApi } from "./offers.api";

export function useOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "offline">("loading");

  useEffect(() => {
    let current = true;
    async function load() {
      try {
        const result = await offersApi.list(true);
        if (!current) return;
        setOffers(result);
        setState("ready");
      } catch {
        if (current) setState("offline");
      }
    }
    void load();
    window.addEventListener("focus", load);
    window.addEventListener("storage", load);
    return () => {
      current = false;
      window.removeEventListener("focus", load);
      window.removeEventListener("storage", load);
    };
  }, []);
  return { offers, state };
}
