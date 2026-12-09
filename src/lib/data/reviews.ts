import type { Review } from "../types";

// Demo reviews. Fictional clients; shown under a "demo data" banner in the app.
type R = Omit<Review, "id" | "hidden">;

const raw: R[] = [
  // c01 running
  { coachId: "c01", clientName: "נועה ל.", stars: 5, text: "התחלתי מאפס, ואחרי חודשיים רצתי 5 ק\"מ ברצף. מסבירה בסבלנות ולא לוחצת.", createdAt: "2026-10-02", coachReply: "כיף לראות אותך מתקדמת, ממשיכים!" },
  { coachId: "c01", clientName: "איתי ב.", stars: 5, text: "אימונים בפארק הירקון בבוקר מוקדם, מסודר ומדויק.", createdAt: "2026-10-20" },
  { coachId: "c01", clientName: "שירה מ.", stars: 4, createdAt: "2026-11-05" },
  { coachId: "c01", clientName: "דניאל כ.", stars: 5, text: "תוכנית אישית שמתאימה למשמרות שלי.", createdAt: "2026-11-22" },
  // c02 running
  { coachId: "c02", clientName: "רון א.", stars: 4, text: "קבוצה נחמדה, קצב טוב גם למי שחוזר אחרי הפסקה.", createdAt: "2026-09-14" },
  { coachId: "c02", clientName: "מיכל ש.", stars: 3, text: "האימון טוב, אבל הקבוצה הייתה גדולה מדי בשבילי.", createdAt: "2026-10-11", coachReply: "תודה על הכנות. הגבלתי את הקבוצה ל-10 משתתפים." },
  // c04 yoga
  { coachId: "c04", clientName: "טל ר.", stars: 5, text: "יוגה בבית בלי לחץ. מביאה מזרן ואת כל מה שצריך.", createdAt: "2026-10-30" },
  { coachId: "c04", clientName: "הדס נ.", stars: 5, createdAt: "2026-11-15" },
  { coachId: "c04", clientName: "אורי ג.", stars: 5, text: "הגב שלי אומר תודה.", createdAt: "2026-11-28" },
  // c05 yoga
  { coachId: "c05", clientName: "יעל ד.", stars: 4, text: "שיעור אונליין מסודר, מצלמה ותיקונים בזמן אמת.", createdAt: "2026-09-25" },
  { coachId: "c05", clientName: "גיל פ.", stars: 4, createdAt: "2026-11-01" },
  // c06 tennis
  { coachId: "c06", clientName: "אסף ק.", stars: 5, text: "מביא מחבטים וכדורים, אז אפשר פשוט להגיע ולנסות.", createdAt: "2026-10-08" },
  { coachId: "c06", clientName: "ליאת ו.", stars: 5, text: "הבת שלי ואני התחלנו יחד. מאוד סבלני.", createdAt: "2026-10-27" },
  { coachId: "c06", clientName: "עמית ח.", stars: 4, createdAt: "2026-11-19" },
  // c07 tennis
  { coachId: "c07", clientName: "נדב ס.", stars: 3, text: "מאמן טוב לשחקנים מתקדמים, פחות למתחילים.", createdAt: "2026-09-30" },
  // c08 boxing
  { coachId: "c08", clientName: "מאיה ט.", stars: 5, text: "אימון קשה ומהנה. יצאתי עם חיוך.", createdAt: "2026-10-15" },
  { coachId: "c08", clientName: "יונתן צ.", stars: 5, text: "כפפות ומיטס כלולים, דגש על טכניקה ולא רק על כוח.", createdAt: "2026-11-09", coachReply: "תודה יונתן, נתראה ביום שלישי." },
  { coachId: "c08", clientName: "רותם י.", stars: 4, createdAt: "2026-11-25" },
  // c09 boxing
  { coachId: "c09", clientName: "עדי ה.", stars: 4, text: "קבוצת ערב באווירה טובה.", createdAt: "2026-10-21" },
  { coachId: "c09", clientName: "שחר ל.", stars: 5, createdAt: "2026-11-12" },
  // c11 swimming
  { coachId: "c11", clientName: "אלון מ.", stars: 5, text: "למדתי לשחות בגיל 40. אין לי מילים.", createdAt: "2026-10-04", coachReply: "היה לי כבוד ללוות אותך." },
  { coachId: "c11", clientName: "קרן ב.", stars: 5, text: "מתאימה מאוד למי שמפחד מהמים.", createdAt: "2026-11-07" },
  // c12 swimming
  { coachId: "c12", clientName: "ניר ע.", stars: 4, text: "שיפרתי את הקראול ואת הנשימה.", createdAt: "2026-10-18" },
  { coachId: "c12", clientName: "דנה ר.", stars: 3, createdAt: "2026-11-21" },
  // c13 pilates
  { coachId: "c13", clientName: "ענבל ש.", stars: 5, text: "סטודיו קטן ונעים, יחס אישי.", createdAt: "2026-10-12" },
  { coachId: "c13", clientName: "תמר פ.", stars: 4, createdAt: "2026-11-03" },
  { coachId: "c13", clientName: "רוני ק.", stars: 5, text: "אחרי לידה זה בדיוק מה שהייתי צריכה.", createdAt: "2026-11-26" },
  // c15 yoga + pilates
  { coachId: "c15", clientName: "אביב נ.", stars: 4, text: "שילוב טוב של יוגה ופילאטיס, באנגלית ובעברית.", createdAt: "2026-11-10" },
  { coachId: "c15", clientName: "סהר ד.", stars: 4, createdAt: "2026-11-30" },
];

export const reviews: Review[] = raw.map((r, i) => ({
  ...r,
  id: `r${String(i + 1).padStart(2, "0")}`,
  hidden: false,
}));
