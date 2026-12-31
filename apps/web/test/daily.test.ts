import { derive } from "@saibyeol/engine-saju";
import { describe, expect, it } from "vitest";
import { describeTodayMe, fillName, todayKST } from "../src/server/daily";
import { TODAY_ME, TODAY_WITH } from "../src/server/narrative/daily-templates";
import { classicTerms, describeDetail } from "../src/server/narrative/detail";

const p = derive({ birthDate: "1990-05-15", birthTime: "14:30", calendarType: "solar", isLeapMonth: false, gender: "female" });
const FORBIDDEN = /운세|운이 좋|운이 나쁘|재물|돈|건강|수명|길흉|운명|천생연분|악연|상극|일간|월령|오행|십신|사주/;

describe("오늘의 결", () => {
  it("todayKST는 한국 시간 기준 날짜", () => {
    expect(todayKST(new Date("2026-12-31T15:30:00Z"))).toBe("2027-01-01"); // UTC 15:30 = KST 00:30 다음날
    expect(todayKST(new Date("2026-12-31T14:30:00Z"))).toBe("2026-12-31");
  });
  it("오늘의 나는 두 문장, 금지 표현 없음", () => {
    const t = describeTodayMe(p, "2026-12-31");
    expect(t.tendency).toMatch(/오늘/);
    expect(t.tip.length).toBeGreaterThan(5);
    for (const v of Object.values(TODAY_ME)) expect(`${v.tendency} ${v.tip}`).not.toMatch(FORBIDDEN);
  });
  it("관계별 템플릿 40개 모두 {B}를 포함하고 금지 표현 없음", () => {
    let n = 0;
    for (const dim of Object.values(TODAY_WITH)) for (const line of Object.values(dim)) { n++; expect(line).toMatch(/\{B\}/); expect(line).not.toMatch(FORBIDDEN); }
    expect(n).toBe(40);
  });
});

describe("조사 처리", () => {
  it("받침에 따라 과/와, 은/는, 이/가", () => {
    expect(fillName("오늘은 {B}와 대화", "지은")).toBe("오늘은 지은과 대화");
    expect(fillName("오늘은 {B}와 대화", "민수")).toBe("오늘은 민수와 대화");
    expect(fillName("{B}은 {B}이 {B}에게", "현우")).toBe("현우는 현우가 현우에게");
    expect(fillName("{B}은 {B}이 {B}에게", "지은")).toBe("지은은 지은이 지은에게");
    expect(fillName("{B}이야기", "지은")).toBe("지은이야기"); // 이+한글은 조사가 아님
  });
});

describe("나의 결 자세히", () => {
  it("다섯 막대의 합은 100 근처, 최강·최약 표시, 문단에 금지 표현 없음", () => {
    const d = describeDetail(p, "단단한 바위와 쇠", "여름");
    expect(d.bars).toHaveLength(5);
    const sum = d.bars.reduce((s, b) => s + b.share, 0);
    expect(sum).toBeGreaterThanOrEqual(97); expect(sum).toBeLessThanOrEqual(103);
    expect(d.bars.filter((b) => b.strongest)).toHaveLength(1);
    expect(d.bars.filter((b) => b.weakest)).toHaveLength(1);
    expect(d.seasonLine).toBe("여름에 태어난 단단한 바위와 쇠");
    expect(`${d.excess.text} ${d.lack.text}`).not.toMatch(FORBIDDEN);
  });
  it("원래 용어 표에는 네 기둥이 있고, 출생시간이 없으면 時가 비어 있다", () => {
    const c = classicTerms(p);
    expect(c.pillars.map((x) => x.value)).toEqual(["庚午", "辛巳", "庚辰", "癸未"]);
    const noTime = derive({ birthDate: "1990-05-15", birthTime: null, calendarType: "solar", isLeapMonth: false, gender: "female" });
    expect(classicTerms(noTime).pillars[3]!.value).toMatch(/출생시간 없음/);
  });
});
