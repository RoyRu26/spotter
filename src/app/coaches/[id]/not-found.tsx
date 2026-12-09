import Link from "next/link";

export default function CoachNotFound() {
  return (
    <main className="flex flex-1 flex-col items-start gap-3 px-4 py-12">
      <h1 className="text-2xl font-bold text-ink">המאמן לא נמצא</h1>
      <p className="text-ink-2">ייתכן שהדף הוסר או שהקישור שגוי.</p>
      <Link
        href="/search"
        className="inline-flex min-h-11 items-center rounded-full bg-action px-5 text-sm font-medium text-on-action hover:opacity-90"
      >
        חזרה לחיפוש
      </Link>
    </main>
  );
}
