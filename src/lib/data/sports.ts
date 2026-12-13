import type { Sport } from "../types";

// Demo list. In production this is the admin-managed `sports` table.
// Strength training leads: it is what most first-time clients come for.
export const sports: Sport[] = [
  { id: "strength", nameHe: "אימוני כוח", nameEn: "Strength Training", detailEn: "Gym", active: true },
  { id: "running", nameHe: "ריצה", nameEn: "Running", active: true },
  { id: "yoga", nameHe: "יוגה", nameEn: "Yoga", active: true },
  { id: "tennis", nameHe: "טניס", nameEn: "Tennis", active: true },
  { id: "boxing", nameHe: "איגרוף", nameEn: "Boxing", active: true },
  { id: "swimming", nameHe: "שחייה", nameEn: "Swimming", active: true },
  { id: "pilates", nameHe: "פילאטיס", nameEn: "Pilates", active: true },
];

export const cities = ["Tel Aviv", "Ramat Gan", "Givatayim", "Herzliya"] as const;
