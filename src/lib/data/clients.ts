import type { Client } from "../types";

// Demo clients for the client side of the demo. Fictional.
export const clients: Client[] = [
  { id: "u1", name: "Noa Ben-David", city: "Tel Aviv" },
  { id: "u2", name: "Amit Golan", city: "Ramat Gan" },
];

/** Demo contact details, shown only once a booking is confirmed (SPEC). Obviously fictional numbers. */
export const demoPhone = (id: string) => `050-000-${id.replace(/\D/g, "").padStart(4, "0")}`;
