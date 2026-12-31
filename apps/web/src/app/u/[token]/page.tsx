import type { Metadata } from "next";
import Link from "next/link";
import { currentUserId } from "@/auth";
import { getOpenPreview } from "@/server/edges";
import { getDerivedProfile, getDisplayName } from "@/server/profile";
import { OpenExistingForm, OpenNewForm } from "./OpenForms";
import { openLinkMessage } from "@/lib/base-url";

export async function generateMetadata(props: PageProps<"/u/[token]">): Promise<Metadata> {
  const { token } = await props.params;
  const preview = await getOpenPreview(token).catch(() => null);
  if (!preview) return { title: "사이별", description: "같은 나라도, 사이마다 다르게." };
  const title = `${preview.ownerName}님의 사이별`;
  const description = openLinkMessage(preview.ownerName);
  return { title, description, openGraph: { title, description, siteName: "사이별", type: "website" }, twitter: { card: "summary", title, description } };
}

export default async function OpenLinkPage(props: PageProps<"/u/[token]">) {
  const { token } = await props.params;
  const preview = await getOpenPreview(token);
  if (!preview) {
    return (
      <section className="pt-16 text-center">
        <h1 className="text-xl font-bold">링크를 찾을 수 없어요</h1>
        <p className="text-sm text-ink-2 mt-2">링크가 바뀌었거나 아직 카드가 없는 분이에요.</p>
        <Link href="/" className="btn btn-ghost mt-8">사이별 알아보기</Link>
      </section>
    );
  }
  const userId = await currentUserId();

  const header = (
    <>
      <p className="text-xs font-semibold text-accent">{preview.ownerName}님의 사이별</p>
      <h1 className="text-2xl font-bold tracking-tight mt-1 leading-snug">
        {preview.ownerName}님과<br />어떤 사이인지 읽어보세요
      </h1>
      {preview.natureText && (
        <div className="card p-5 mt-5">
          <p className="text-xs text-ink-3 font-semibold">{preview.ownerName}님의 타고난 결</p>
          <p className="mt-1 text-sm leading-relaxed">{preview.natureText}</p>
        </div>
      )}
      <p className="text-ink-2 text-sm mt-5 leading-relaxed">
        어떤 사이인지 고르고 본인 정보를 입력하면, {preview.ownerName}님이 확인한 뒤 두 사람의 사이가 열려요. 결과는 두 분 모두에게 똑같이 보여요.
      </p>
      <ul className="mt-3 text-xs text-ink-3 grid gap-1">
        <li>· 입력하는 것: 이름, 생년월일, (알면) 출생시간, 성별</li>
        <li>· 상대에게 보이는 것: 거기서 읽어낸 성향과 두 사람 사이의 해석</li>
        <li>· 보이지 않는 것: 생년월일과 출생시간 그 자체</li>
      </ul>
    </>
  );

  if (!userId) {
    return (
      <section className="pt-8">
        {header}
        <Link href={`/login?next=/u/${encodeURIComponent(token)}`} className="btn btn-primary mt-8 w-full">시작하기</Link>
      </section>
    );
  }
  if (userId === preview.ownerId) {
    return (
      <section className="pt-8">
        {header}
        <div className="card p-5 mt-8 text-sm text-ink-2">이건 내 링크예요. 가까운 사람에게 보내면 그 사람이 여기서 사이를 열 수 있어요.</div>
        <Link href="/me" className="btn btn-ghost mt-4">내 카드로</Link>
      </section>
    );
  }
  const [profile, name] = await Promise.all([getDerivedProfile(userId), getDisplayName(userId)]);
  return (
    <section className="pt-8">
      {header}
      <div className="mt-8">
        {profile
          ? <OpenExistingForm token={token} ownerName={preview.ownerName} myName={name} />
          : <OpenNewForm token={token} ownerName={preview.ownerName} initialDisplayName={name === "이름 없음" ? "" : name} />}
      </div>
    </section>
  );
}
