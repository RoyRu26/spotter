import { ComingSoon } from "@/components/ComingSoon";

export const metadata = { title: "הזמנות · Spotter" };

export default function BookingsPage() {
  return (
    <ComingSoon
      title="ההזמנות שלי"
      body="כאן יופיעו האימונים הקרובים וההיסטוריה שלך. המסך ייבנה יחד עם זרימת בקשת ההזמנה."
    />
  );
}
