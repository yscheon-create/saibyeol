// 열린 링크: C가 A의 링크로 들어와 유형을 고르고 입력 → 확인 대기 → A가 확인 → 활성. 로컬 Postgres 필요.
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "../src/db";
import { users } from "../src/db/schema";
import { confirmEdge, getEdgeResult, getOpenPreview, getOrCreateOpenToken, listEdgesFor, openEdge, revokeEdge, rotateOpenToken } from "../src/server/edges";
import { saveOwnSourceData } from "../src/server/source-data";

const run = process.env.DATABASE_URL ? describe : describe.skip;
async function mkUser(name: string) {
  const [u] = await db.insert(users).values({ email: `${name}-${Date.now()}-${Math.random()}@test.local`, name, displayName: name }).returning();
  return u!.id;
}
const src = (d: string, t: string | null, g: "female" | "male") => ({ birthDate: d, calendarType: "solar" as const, isLeapMonth: false, birthTime: t, gender: g });

run("열린 링크 (통합)", () => {
  let a = "", c = "", d = "";
  beforeAll(async () => {
    a = await mkUser("지은"); c = await mkUser("현우"); d = await mkUser("수민");
    await saveOwnSourceData(a, src("1981-05-16", "17:40", "female"));
  });
  afterAll(async () => { for (const id of [a, c, d]) await db.delete(users).where(eq(users.id, id)); });

  it("카드가 있어야 링크가 생기고, 미리보기에는 타고난 결만 있다", async () => {
    const token = await getOrCreateOpenToken(a);
    expect(token.length).toBeGreaterThanOrEqual(22);
    expect(await getOrCreateOpenToken(a)).toBe(token); // 같은 사용자는 같은 토큰
    const pv = await getOpenPreview(token);
    expect(pv?.ownerName).toBe("지은");
    expect(pv?.natureText).toMatch(/큰 나무/);
    expect(JSON.stringify(pv)).not.toMatch(/1981|17:40/);
  });

  it("C가 들어오면 확인 대기, 결과는 아직 없다. A의 목록 맨 위, C의 목록에도 보인다", async () => {
    const token = await getOrCreateOpenToken(a);
    await expect(openEdge(token, c, ["friend"])).rejects.toThrow(/본인 정보/);
    await saveOwnSourceData(c, src("1994-03-26", "11:00", "male"));
    const { edgeId, existing } = await openEdge(token, c, ["friend", "coworker"]);
    expect(existing).toBe(false);
    const again = await openEdge(token, c, ["romance"]);
    expect(again).toEqual({ edgeId, existing: true }); // 중복 생성 없음

    const viewA = await getEdgeResult(edgeId, a);
    expect(viewA?.state).toBe("candidate");
    expect(viewA?.awaitingConfirm).toBe(true);
    expect(Object.keys(viewA!.results)).toHaveLength(0);
    expect((await listEdgesFor(a)).find((x) => x.id === edgeId)?.awaitingConfirm).toBe(true);
    expect((await listEdgesFor(c)).find((x) => x.id === edgeId)?.counterpartName).toBe("지은");
  });

  it("C는 확인할 수 없고, A가 유형을 바꿔 확인하면 활성 + 결과", async () => {
    const edgeId = (await listEdgesFor(a)).find((x) => x.awaitingConfirm)!.id;
    await expect(confirmEdge(edgeId, c)).rejects.toThrow(/권한/);
    await confirmEdge(edgeId, a, ["friend"]);
    const view = await getEdgeResult(edgeId, c);
    expect(view?.state).toBe("active");
    expect(view?.types).toEqual(["friend"]);
    expect(view!.results.friend!.sections).toHaveLength(4);
    expect(view!.results.friend!.headline).toBeTruthy();
    await expect(confirmEdge(edgeId, a)).rejects.toThrow(/확인할 수 있는/); // 두 번 확인 불가
  });

  it("A가 거절하면 revoked. 자기 링크로 자기와는 못 연다. 재발급하면 옛 링크는 죽는다", async () => {
    const token = await getOrCreateOpenToken(a);
    await saveOwnSourceData(d, src("1990-01-01", null, "female"));
    const { edgeId } = await openEdge(token, d, ["family"]);
    await revokeEdge(edgeId, a);
    expect((await getEdgeResult(edgeId, d))?.state).toBe("revoked");
    await expect(openEdge(token, a, ["friend"])).rejects.toThrow(/나 자신/);
    const newToken = await rotateOpenToken(a);
    expect(newToken).not.toBe(token);
    expect(await getOpenPreview(token)).toBeNull();
    expect((await getOpenPreview(newToken))?.ownerName).toBe("지은");
  });
});
