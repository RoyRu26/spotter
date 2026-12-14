import { Activity, BoxingGlove, Dumbbell, PersonRunning, PersonSwimming, TennisBall } from "lucide-react";

const icons = {
  strength: Dumbbell,
  running: PersonRunning,
  swimming: PersonSwimming,
  boxing: BoxingGlove,
  tennis: TennisBall,
};

export function SportIcon({ sport, className }: { sport: string; className: string }) {
  if (sport === "yoga" || sport === "pilates") {
    return (
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={`sport-icon ${className}`}>
        {sport === "yoga" ? (
          <>
            <path d="M12 17c-4-3-5-7 0-14 5 7 4 11 0 14Z" />
            <path d="M9 12C7 10 5 9 2 9c0 6 3 11 10 11S22 15 22 9c-3 0-5 1-7 3" />
          </>
        ) : (
          <>
            <circle cx="6" cy="6" r="2" />
            <path d="m7 11 5 7 8-11 2-1M8 12l7-1M2 21h20" />
          </>
        )}
      </svg>
    );
  }
  const Icon = Object.hasOwn(icons, sport) ? icons[sport as keyof typeof icons] : Activity;
  return <Icon aria-hidden="true" strokeWidth={1.75} className={`sport-icon ${className}`} />;
}
