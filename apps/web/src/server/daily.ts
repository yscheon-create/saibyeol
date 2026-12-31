// 오늘의 결: 엔진 dailyTone + 템플릿 → 사용자 문장. 날짜는 한국 표준시 기준.
import { dailyTone, type CommonDimension, type DerivedProfile } from "@saibyeol/engine-saju";
import { and, eq, or } from "drizzle-orm";
import { db } from "@/db";
import { relationshipEdges } from "@/db/schema";
import { DAILY_TEMPLATE_VERSION, TODAY_ME, TODAY_WITH } from "./narrative/daily-templates";
import { getDisplayName } from "./profile";
import { josa } from "./narrative/render";

/** 오늘 날짜(한국 표준시) YYYY-MM-DD */
export function todayKST(now: Date = new Date()): string {
  const kst = new Date(now.getTime() + 9 * 3600_000);
  return kst.toISOString().slice(0, 10);
}

export interface TodayMe { date: string; tendency: string; tip: string; version: string }

export function describeTodayMe(profile: DerivedProfile, date: string): TodayMe {
  const t = dailyTone(profile, date);
  const m = TODAY_ME[t.keynote];
  return { date, tendency: m.tendency, tip: m.tip, version: DAILY_TEMPLATE_VERSION };
}

export interface TodayWith { edgeId: string; counterpartName: string; /** "지은과는" */ withLabel: string; line: string }

/** 활성 관계마다 "오늘 ○○와는" 한 줄. 관계의 가장 부딪히는 차원(첫 유형 기준)을 쓴다. */
export async function describeTodayWith(userId: string, profile: DerivedProfile, date: string): Promise<TodayWith[]> {
  const t = dailyTone(profile, date);
  const rows = await db.query.relationshipEdges.findMany({
    where: and(eq(relationshipEdges.state, "active"), or(eq(relationshipEdges.userAId, userId), eq(relationshipEdges.userBId, userId))),
    with: { narratives: { columns: { relationshipType: true, frictionDimension: true } } },
  });
  const out: TodayWith[] = [];
  for (const e of rows) {
    const otherId = e.userAId === userId ? e.userBId : e.userAId;
    if (!otherId) continue;
    const first = e.types[0];
    const n = e.narratives.find((x) => x.relationshipType === first) ?? e.narratives[0];
    const dim = (n?.frictionDimension ?? "friction") as CommonDimension;
    const name = await getDisplayName(otherId);
    const tpl = TODAY_WITH[dim]?.[t.keynote] ?? TODAY_WITH.friction[t.keynote];
    out.push({ edgeId: e.id, counterpartName: name, withLabel: `${josa(name, "와")}는`, line: fillName(tpl, name) });
  }
  return out;
}

/** {B}와 → 받침에 따라 과/와, {B}은 → 은/는, {B}이 → 이/가. 그 외 {B}는 이름 그대로 */
export function fillName(tpl: string, name: string): string {
  return tpl
    .replace(/\{B\}와/g, josa(name, "와"))
    .replace(/\{B\}은/g, josa(name, "은"))
    .replace(/\{B\}이(?![가-힣])/g, josa(name, "이"))
    .replaceAll("{B}", name);
}

/** 한 관계에 대한 오늘 한 줄 (목록 화면용) */
export async function todayLineFor(edgeId: string, userId: string, profile: DerivedProfile, date: string): Promise<string | null> {
  const all = await describeTodayWith(userId, profile, date);
  return all.find((x) => x.edgeId === edgeId)?.line ?? null;
}

