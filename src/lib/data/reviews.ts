import type { Review } from "../types";

// Demo reviews. Fictional clients; shown under a "demo data" banner in the app.
type R = Omit<Review, "id" | "hidden">;

const raw: R[] = [
  // c01 running
  { coachId: "c01", clientName: "Noa L.", stars: 5, text: "I started from zero, and after two months I ran 5K without stopping. Explains patiently and never pushes.", createdAt: "2026-10-02", coachReply: "So good to see you progress, let's keep going!" },
  { coachId: "c01", clientName: "Itai B.", stars: 5, text: "Early-morning sessions in Yarkon Park, organized and precise.", createdAt: "2026-10-20" },
  { coachId: "c01", clientName: "Shira M.", stars: 4, createdAt: "2026-11-05" },
  { coachId: "c01", clientName: "Daniel K.", stars: 5, text: "A personal plan that fits around my shifts.", createdAt: "2026-11-22" },
  // c02 running
  { coachId: "c02", clientName: "Ron A.", stars: 4, text: "Nice group, and a good pace even if you're coming back after a break.", createdAt: "2026-09-14" },
  { coachId: "c02", clientName: "Michal S.", stars: 3, text: "Good session, but the group was too big for me.", createdAt: "2026-10-11", coachReply: "Thanks for being honest. I've capped the group at 10 people." },
  // c04 yoga
  { coachId: "c04", clientName: "Tal R.", stars: 5, text: "Yoga at home with zero pressure. She brings a mat and everything you need.", createdAt: "2026-10-30" },
  { coachId: "c04", clientName: "Hadas N.", stars: 5, createdAt: "2026-11-15" },
  { coachId: "c04", clientName: "Uri G.", stars: 5, text: "My back says thank you.", createdAt: "2026-11-28" },
  // c05 yoga
  { coachId: "c05", clientName: "Yael D.", stars: 4, text: "A well-run online class, with corrections on camera in real time.", createdAt: "2026-09-25" },
  { coachId: "c05", clientName: "Gil P.", stars: 4, createdAt: "2026-11-01" },
  // c06 tennis
  { coachId: "c06", clientName: "Asaf K.", stars: 5, text: "He brings rackets and balls, so you can just show up and try.", createdAt: "2026-10-08" },
  { coachId: "c06", clientName: "Liat V.", stars: 5, text: "My daughter and I started together. Very patient.", createdAt: "2026-10-27" },
  { coachId: "c06", clientName: "Amit H.", stars: 4, createdAt: "2026-11-19" },
  // c07 tennis
  { coachId: "c07", clientName: "Nadav S.", stars: 3, text: "A good coach for advanced players, less so for beginners.", createdAt: "2026-09-30" },
  // c08 boxing
  { coachId: "c08", clientName: "Maya T.", stars: 5, text: "Hard and fun. I left with a smile.", createdAt: "2026-10-15" },
  { coachId: "c08", clientName: "Yonatan Z.", stars: 5, text: "Gloves and mitts included, and the focus is on technique, not just power.", createdAt: "2026-11-09", coachReply: "Thanks Yonatan, see you Tuesday." },
  { coachId: "c08", clientName: "Rotem Y.", stars: 4, createdAt: "2026-11-25" },
  // c09 boxing
  { coachId: "c09", clientName: "Adi H.", stars: 4, text: "An evening group with a good vibe.", createdAt: "2026-10-21" },
  { coachId: "c09", clientName: "Shahar L.", stars: 5, createdAt: "2026-11-12" },
  // c11 swimming
  { coachId: "c11", clientName: "Alon M.", stars: 5, text: "I learned to swim at 40. I have no words.", createdAt: "2026-10-04", coachReply: "It was an honor to be part of it." },
  { coachId: "c11", clientName: "Keren B.", stars: 5, text: "Perfect for anyone who's afraid of the water.", createdAt: "2026-11-07" },
  // c12 swimming
  { coachId: "c12", clientName: "Nir A.", stars: 4, text: "My front crawl and my breathing both got better.", createdAt: "2026-10-18" },
  { coachId: "c12", clientName: "Dana R.", stars: 3, createdAt: "2026-11-21" },
  // c13 pilates
  { coachId: "c13", clientName: "Inbal S.", stars: 5, text: "A small, pleasant studio with personal attention.", createdAt: "2026-10-12" },
  { coachId: "c13", clientName: "Tamar P.", stars: 4, createdAt: "2026-11-03" },
  { coachId: "c13", clientName: "Roni K.", stars: 5, text: "After giving birth, this was exactly what I needed.", createdAt: "2026-11-26" },
  // c15 yoga + pilates
  { coachId: "c15", clientName: "Aviv N.", stars: 4, text: "A good mix of yoga and Pilates, in English and Hebrew.", createdAt: "2026-11-10" },
  { coachId: "c15", clientName: "Sahar D.", stars: 4, createdAt: "2026-11-30" },
  // c16 strength
  { coachId: "c16", clientName: "Galit H.", stars: 5, text: "I was scared to walk into a gym. A month later I train on my own with the plan he built.", createdAt: "2026-10-06" },
  { coachId: "c16", clientName: "Moshe R.", stars: 5, text: "Explains every exercise until the technique is right.", createdAt: "2026-11-02" },
  { coachId: "c16", clientName: "Lia B.", stars: 4, createdAt: "2026-11-24" },
  // c17 strength
  { coachId: "c17", clientName: "Yoel T.", stars: 5, text: "Really a small group, and you get personal attention.", createdAt: "2026-10-23", coachReply: "Glad to have you with us!" },
  { coachId: "c17", clientName: "Reut G.", stars: 4, createdAt: "2026-11-17" },
  // c18 strength
  { coachId: "c18", clientName: "Anna K.", stars: 4, text: "Convenient that he comes to me with all the gear.", createdAt: "2026-11-08" },
  { coachId: "c18", clientName: "Ben S.", stars: 5, createdAt: "2026-11-29" },
];

export const reviews: Review[] = raw.map((r, i) => ({
  ...r,
  id: `r${String(i + 1).padStart(2, "0")}`,
  hidden: false,
}));
