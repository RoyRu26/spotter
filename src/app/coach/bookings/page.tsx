import { ComingSoon } from "@/components/ComingSoon";

export const metadata = { title: "Booking requests · Spotter" };

export default function CoachBookingsPage() {
  return (
    <ComingSoon
      title="Bookings"
      body="Booking requests to accept or decline, confirmed sessions, and marking a session as done. This screen comes with the booking request flow."
      link={{ href: "/coach", label: "Go to my page" }}
    />
  );
}
