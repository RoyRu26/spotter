import { ComingSoon } from "@/components/ComingSoon";

export const metadata = { title: "Calendar · Spotter" };

export default function CoachCalendarPage() {
  return (
    <ComingSoon
      title="Calendar"
      body="Your weekly hours, blocked dates and upcoming sessions. This screen comes with the booking request flow."
      link={{ href: "/coach", label: "Go to my page" }}
    />
  );
}
