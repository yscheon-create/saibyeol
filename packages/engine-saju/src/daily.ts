// dailyTone(): 오늘 날짜의 글자(일진)가 내 일간에 대해 갖는 역할 → 오늘의 기조.
// 운세가 아니다. 길흉·재물·건강·예측을 말하지 않고, "오늘 나는 어떤 결이기 쉬운가"의 경향만 돌려준다.
// 순수 함수: 같은 프로파일과 같은 날짜면 같은 출력. 날짜는 호출부가 한국 표준시 기준 YYYY-MM-DD로 넘긴다.
import { Solar } from "lunar-typescript";
import { BRANCH_ELEMENT, STEM_ELEMENT, isBranchClash, isBranchCombination, tenGodOf } from "./tables";
import type { Branch, DerivedProfile, Element, Stem, TenGod } from "./types";

/** 오늘의 기조. 십신 10가지를 사용자 언어의 기조 10가지로 번역한 식별자 */
export type DailyKeynote =
  | "self-steady" // 비견: 내 결이 또렷한 날
  | "self-push" // 겁재: 밀어붙이기 쉬운 날
  | "express-easy" // 식신: 표현이 편한 날
  | "express-sharp" // 상관: 말이 날카로워지기 쉬운 날
  | "reach-wide" // 편재: 바깥으로 넓어지는 날
  | "reach-careful" // 정재: 챙기고 정리하는 날
  | "pressure" // 편관: 압박을 느끼기 쉬운 날
  | "order" // 정관: 틀 안에서 안정되는 날
  | "inward" // 편인: 안으로 들어가는 날
  | "receive"; // 정인: 받아들이기 좋은 날

const KEYNOTE_OF: Record<TenGod, DailyKeynote> = {
  bijian: "self-steady", geopjae: "self-push", siksin: "express-easy", sanggwan: "express-sharp",
  pyeonjae: "reach-wide", jeongjae: "reach-careful", pyeongwan: "pressure", jeonggwan: "order",
  pyeonin: "inward", jeongin: "receive",
};

export interface DailyTone {
  /** YYYY-MM-DD (호출부가 넘긴 값 그대로) */
  date: string;
  keynote: DailyKeynote;
  /** 오늘 글자의 기운 */
  dayElement: Element;
  /** 오늘 지지가 내 일지와 합(true)·충(false)인가. 둘 다 아니면 null */
  branchRelation: "combine" | "clash" | null;
}

function dayPillarOf(date: string): { stem: Stem; branch: Branch } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) throw new Error(`date 형식 오류: ${date} (YYYY-MM-DD)`);
  const gz = Solar.fromYmdHms(Number(m[1]), Number(m[2]), Number(m[3]), 12, 0, 0).getLunar().getDayInGanZhi();
  return { stem: gz.charAt(0) as Stem, branch: gz.charAt(1) as Branch };
}

/** 내 프로파일 × 오늘 날짜 → 오늘의 기조 */
export function dailyTone(profile: DerivedProfile, date: string): DailyTone {
  const today = dayPillarOf(date);
  const god = tenGodOf(profile.dayMaster.stem, today.stem);
  const mine = profile.pillars.day.branch;
  const branchRelation = isBranchCombination(mine, today.branch) ? "combine" : isBranchClash(mine, today.branch) ? "clash" : null;
  return { date, keynote: KEYNOTE_OF[god], dayElement: STEM_ELEMENT[today.stem], branchRelation };
}

/** 오늘 지지의 기운 (보조 정보) */
export function dayBranchElement(date: string): Element {
  return BRANCH_ELEMENT[dayPillarOf(date).branch];
}
