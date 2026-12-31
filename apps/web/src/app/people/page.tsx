import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUserId } from "@/auth";
import { listEdgesFor, RELATIONSHIP_TYPE_LABEL } from "@/server/edges";
import { getDerivedProfile, getDisplayName } from "@/server/profile";
import { getOrCreateOpenToken } from "@/server/edges";
import { MyLink } from "@/components/MyLink";
import { describeTodayWith, todayKST } from "@/server/daily";
import { baseUrl, openLinkMessage } from "@/lib/base-url";

const STATE_LABEL = { candidate: "초대 대기", active: "열림", revoked: "닫힘" } as const;
const stateLabel = (it: { state: keyof typeof STATE_LABEL; awaitingConfirm: boolean }) => it.awaitingConfirm ? "확인 대기" : STATE_LABEL[it.state];

export default async function PeoplePage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/people");
  const profile = await getDerivedProfile(userId);
  if (!profile) redirect("/me");
  const [name, token, base] = await Promise.all([getDisplayName(userId), getOrCreateOpenToken(userId), baseUrl()]);
  const todayLines = new Map((await describeTodayWith(userId, profile, todayKST())).map((w) => [w.edgeId, w.line]));
  const items = (await listEdgesFor(userId)).sort((a, b) => Number(b.awaitingConfirm && b.iAmA) - Number(a.awaitingConfirm && a.iAmA));

  return (
    <section className="pt-8">
      <div className="flex items-end justify-between">
        <h1 className="text-2xl font-bold tracking-tight">내 사이</h1>
        <Link href="/people/new" className="btn btn-ghost">전용 초대</Link>
      </div>
      <div className="mt-6"><MyLink url={`${base}/u/${token}`} message={openLinkMessage(name)} compact /></div>
      {items.length === 0 ? (
        <div className="card p-6 mt-6 text-sm text-ink-2">
          아직 열린 사이가 없어요. 위의 내 링크를 가까운 사람들에게 보내보세요.
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {items.map((it) => (
            <li key={it.id}>
              <Link href={`/r/${it.id}`} className="card p-5 block hover:bg-paper-2/40">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{it.counterpartName}</span>
                  <span className={`text-xs font-semibold ${it.state === "active" ? "text-good" : it.state === "candidate" ? "text-mid" : "text-ink-3"}`}>
                    {stateLabel(it)}
                  </span>
                </div>
                <div className="mt-1 text-xs text-ink-3">{it.types.map((t) => RELATIONSHIP_TYPE_LABEL[t]).join(" · ")}</div>
                {it.headline && <p className="mt-3 text-sm text-ink-2">{it.headline}</p>}
                {todayLines.get(it.id) && <p className="mt-2 text-sm"><span className="text-xs text-accent font-semibold mr-1">오늘</span>{todayLines.get(it.id)}</p>}
                {it.state === "candidate" && !it.awaitingConfirm && <p className="mt-3 text-sm text-ink-2">상대가 아직 입력하지 않았어요. 초대 링크를 다시 보내볼까요?</p>}
                {it.awaitingConfirm && it.iAmA && <p className="mt-3 text-sm text-ink">{it.counterpartName}님이 사이를 열었어요. 확인하면 결과가 열려요 →</p>}
                {it.awaitingConfirm && !it.iAmA && <p className="mt-3 text-sm text-ink-2">{it.counterpartName}님의 확인을 기다리는 중이에요.</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
