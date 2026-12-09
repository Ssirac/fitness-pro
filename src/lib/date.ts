/* Hand-written Azerbaijani dates: many browsers ship without az-AZ names and print "M12" and "Thu". */
const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
const DAYS = ["Bazar", "B.e.", "Ç.a.", "Çər.", "C.a.", "Cümə", "Şən."];

export const fmtDate = (d: Date, weekday = false) => `${weekday ? DAYS[d.getDay()] + ", " : ""}${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const fmtMonth = (d: Date) => `${MONTHS[d.getMonth()].replace(/^./, c => (c === "i" ? "İ" : c.toUpperCase()))} ${d.getFullYear()}`;
