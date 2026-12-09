import type { Sport } from "../types";

// Demo list. In production this is the admin-managed `sports` table.
export const sports: Sport[] = [
  { id: "running", nameHe: "ריצה", nameEn: "Running", active: true },
  { id: "yoga", nameHe: "יוגה", nameEn: "Yoga", active: true },
  { id: "tennis", nameHe: "טניס", nameEn: "Tennis", active: true },
  { id: "boxing", nameHe: "איגרוף", nameEn: "Boxing", active: true },
  { id: "swimming", nameHe: "שחייה", nameEn: "Swimming", active: true },
  { id: "pilates", nameHe: "פילאטיס", nameEn: "Pilates", active: true },
];

export const cities = ["תל אביב", "רמת גן", "גבעתיים", "הרצליה"] as const;
