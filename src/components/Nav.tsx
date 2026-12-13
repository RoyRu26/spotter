import { getSession } from "@/lib/session";
import { BottomNav, TopNav, type NavRole } from "./BottomNav";

// Server side of the navigation: who is signed in decides which tabs show.
// Reads the session cookie, so the layout renders these inside Suspense.

async function role(): Promise<NavRole> {
  return (await getSession()) ? "coach" : "guest";
}

export async function SessionTopNav() {
  return <TopNav role={await role()} />;
}

export async function SessionBottomNav() {
  return <BottomNav role={await role()} />;
}
