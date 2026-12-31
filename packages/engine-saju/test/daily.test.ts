import { describe, expect, it } from "vitest";
import { dailyTone } from "../src/daily";
import { derive } from "../src/derive";

const p = derive({ birthDate: "1990-05-15", birthTime: "14:30", calendarType: "solar", isLeapMonth: false, gender: "female" }); // 庚辰 일주

describe("dailyTone: 오늘의 기조", () => {
  it("2026-12-31은 己卯일. 庚 일간에게 己는 정인 → receive. 卯와 辰은 합도 충도 아님", () => {
    const t = dailyTone(p, "2026-12-31");
    expect(t).toEqual({ date: "2026-12-31", keynote: "receive", dayElement: "earth", branchRelation: null });
  });
  it("일지 합: 庚辰 일주에게 酉일(2027-01-06 乙酉)은 combine", () => {
    expect(dailyTone(p, "2027-01-06").branchRelation).toBe("combine");
  });
  it("같은 입력이면 같은 출력, 날짜가 다르면 기조가 바뀐다", () => {
    expect(dailyTone(p, "2026-12-31")).toEqual(dailyTone(p, "2026-12-31"));
    const keys = new Set(Array.from({ length: 10 }, (_, i) => dailyTone(p, `2027-01-${String(i + 1).padStart(2, "0")}`).keynote));
    expect(keys.size).toBe(10); // 열흘이면 열 기조가 한 바퀴
  });
  it("일지 충: 庚辰 일주에게 戌일은 clash", () => {
    // 2027-01-07은 丙戌일
    expect(dailyTone(p, "2027-01-07").branchRelation).toBe("clash");
  });
  it("잘못된 날짜는 오류", () => {
    expect(() => dailyTone(p, "2026/12/31")).toThrow(/date/);
  });
});
