import type { ProfileCardSummary } from "@/server/profile";
import type { ProfileDetail, ClassicTerms } from "@/server/narrative/detail";
import type { TodayMe, TodayWith } from "@/server/daily";
import { toggleClassicTerms } from "@/app/actions";
import Link from "next/link";

export function ProfileCard({ name, summary }: { name: string; summary: ProfileCardSummary }) {
  return (
    <div className="card p-6">
      <p className="text-xs font-semibold text-accent">나의 결</p>
      <h2 className="text-2xl font-bold mt-1 tracking-tight">{name}</h2>
      <div className="mt-5">
        <p className="text-xs text-ink-3 font-semibold">타고난 결</p>
        <p className="mt-1 leading-relaxed">{summary.nature.text}</p>
      </div>
      <dl className="mt-6 pt-5 border-t border-line grid gap-4">
        {summary.lines.map((l) => (
          <div key={l.label}>
            <dt className="text-xs text-ink-3 font-semibold">{l.label}</dt>
            <dd className="mt-0.5 leading-relaxed">{l.text}</dd>
          </div>
        ))}
      </dl>
      {!summary.hasBirthTime && (
        <p className="mt-5 text-xs text-ink-3">출생시간을 더하면 이 카드가 더 정밀해져요.</p>
      )}
    </div>
  );
}

/** 나의 결 자세히 — 펼쳐 보는 섹션 */
export function ProfileDetailCard({ detail, classic, showClassic }: { detail: ProfileDetail; classic: ClassicTerms | null; showClassic: boolean }) {
  return (
    <details className="card p-6 group">
      <summary className="cursor-pointer list-none flex items-center justify-between">
        <span className="font-semibold">나의 결 자세히</span>
        <span className="text-xs text-ink-3 group-open:hidden">펼치기</span>
        <span className="text-xs text-ink-3 hidden group-open:inline">접기</span>
      </summary>

      <p className="mt-5 text-sm text-ink-2">{detail.seasonLine}</p>

      <div className="mt-4 grid gap-2">
        {detail.bars.map((b) => (
          <div key={b.element} className="flex items-center gap-3 text-sm">
            <span className={`w-8 shrink-0 ${b.strongest ? "font-semibold" : b.weakest ? "text-ink-3" : ""}`}>{b.label}</span>
            <div className="flex-1 h-2 rounded-full bg-paper-2 overflow-hidden">
              <div className={`h-full rounded-full ${b.strongest ? "bg-accent" : b.weakest ? "bg-line" : "bg-ink-3"}`} style={{ width: `${Math.max(4, b.share)}%` }} />
            </div>
            <span className="w-14 text-right text-xs text-ink-3">{b.share === 0 ? "거의 없음" : `${b.share}%`}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5">
        <div>
          <p className="text-xs text-ink-3 font-semibold">{detail.excess.label}</p>
          <p className="mt-1 leading-relaxed">{detail.excess.text}</p>
        </div>
        <div>
          <p className="text-xs text-ink-3 font-semibold">{detail.lack.label}</p>
          <p className="mt-1 leading-relaxed">{detail.lack.text}</p>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-line">
        <form action={toggleClassicTerms} className="flex items-center justify-between">
          <input type="hidden" name="on" value={showClassic ? "0" : "1"} />
          <span className="text-sm">원래 용어로 보기 <span className="text-xs text-ink-3">(나에게만 보여요)</span></span>
          <button className={`chip ${showClassic ? "bg-ink text-white" : "bg-paper-2 text-ink-2"}`}>{showClassic ? "켜짐" : "꺼짐"}</button>
        </form>
        {showClassic && classic && (
          <div className="mt-4 grid gap-4 text-sm">
            <div className="grid grid-cols-4 gap-2 text-center">
              {classic.pillars.map((p) => (
                <div key={p.label} className="rounded-xl bg-paper-2 py-3">
                  <div className="text-xs text-ink-3">{p.label}</div>
                  <div className="mt-1 font-semibold">{p.value}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-ink-3 font-semibold mb-1">오행</p>
                {classic.elements.map((e) => <div key={e.label} className="flex justify-between"><span>{e.label}</span><span className="text-ink-2">{e.value}</span></div>)}
              </div>
              <div>
                <p className="text-xs text-ink-3 font-semibold mb-1">십신</p>
                {classic.tenGods.map((g) => <div key={g.label} className="flex justify-between"><span>{g.label}</span><span className="text-ink-2">{g.value}</span></div>)}
              </div>
            </div>
            <p className="text-xs text-ink-3">이 표는 내 카드에서만 보이고, 상대나 공유 카드에는 나가지 않아요.</p>
          </div>
        )}
      </div>
    </details>
  );
}

/** 오늘의 결 */
export function TodayCard({ me, withOthers }: { me: TodayMe; withOthers: TodayWith[] }) {
  const [y, m, d] = me.date.split("-");
  return (
    <div className="card p-6">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-semibold text-accent">오늘의 결</p>
        <p className="text-xs text-ink-3">{Number(m)}월 {Number(d)}일 <span className="sr-only">{y}년</span></p>
      </div>
      <p className="mt-3 leading-relaxed">{me.tendency}</p>
      <p className="mt-1 leading-relaxed text-ink-2">{me.tip}</p>
      {withOthers.length > 0 && (
        <ul className="mt-5 pt-5 border-t border-line grid gap-3">
          {withOthers.map((w) => (
            <li key={w.edgeId}>
              <Link href={`/r/${w.edgeId}`} className="block hover:opacity-80">
                <p className="text-xs text-ink-3 font-semibold">오늘 {w.withLabel}</p>
                <p className="mt-0.5 text-sm leading-relaxed">{w.line}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {withOthers.length === 0 && (
        <p className="mt-5 pt-5 border-t border-line text-sm text-ink-3">사이가 열리면 여기에 ‘오늘 ○○와는’ 한 줄이 사람마다 붙어요.</p>
      )}
    </div>
  );
}
