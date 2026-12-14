// Display formats for Israel wall-clock strings ("YYYY-MM-DDTHH:MM"). Formatted
// in UTC on purpose: the string already is the local time, so no zone shift.

const at = (local: string) =>
  new Date(Date.UTC(+local.slice(0, 4), +local.slice(5, 7) - 1, +local.slice(8, 10)));

const dayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const weekdayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });

/** "Tue 16 Dec" */
export const formatDay = (local: string) => dayFmt.format(at(local)).replace(",", "");
/** "Tue" */
export const formatWeekday = (local: string) => weekdayFmt.format(at(local));
/** "16" */
export const formatDate = (local: string) => String(+local.slice(8, 10));
/** "Tue 16 Dec, 18:00" */
export const formatWhen = (local: string) => `${formatDay(local)}, ${local.slice(11, 16)}`;
