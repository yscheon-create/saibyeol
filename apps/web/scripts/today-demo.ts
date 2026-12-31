// 오늘의 결·나의 결 자세히 확인용. npx tsx scripts/today-demo.ts 1988-12-03 없음 2026-12-31
import { dailyTone, derive } from "@saibyeol/engine-saju";
import { summarizeProfile } from "../src/server/profile";
import { describeDetail } from "../src/server/narrative/detail";
import { describeTodayMe, fillName } from "../src/server/daily";
import { TODAY_WITH } from "../src/server/narrative/daily-templates";
const [d, t, date] = process.argv.slice(2);
const p = derive({ birthDate: d ?? "1988-12-03", birthTime: !t || t === "없음" ? null : t, calendarType: "solar", isLeapMonth: false, gender: "male" });
const s = summarizeProfile(p); const det = describeDetail(p, s.nature.image, s.nature.season);
console.log(`[나의 결 자세히] ${det.seasonLine}`);
for (const b of det.bars) console.log(`  ${b.label.padEnd(2)} ${"█".repeat(Math.round(b.share / 5)).padEnd(20)} ${String(b.share).padStart(3)}%${b.strongest ? "  ◀ 넘침" : b.weakest ? "  ◀ 모자람" : ""}`);
console.log(`\n${det.excess.label}\n${det.excess.text}\n\n${det.lack.label}\n${det.lack.text}`);
const day = date ?? "2026-12-31"; const tm = describeTodayMe(p, day); const k = dailyTone(p, day).keynote;
console.log(`\n[오늘의 결 ${day}] (${k})\n${tm.tendency} ${tm.tip}`);
for (const dim of ["communication", "emotional", "pace", "friction"] as const) console.log(`  ${dim.padEnd(13)} 오늘 지은과는: ${fillName(TODAY_WITH[dim][k], "지은")}`);
