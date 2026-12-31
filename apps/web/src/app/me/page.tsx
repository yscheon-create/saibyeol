import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUserId } from "@/auth";
import { deleteMyInfo, saveMyInfo, signOutAction } from "@/app/actions";
import { ProfileCard, ProfileDetailCard, TodayCard } from "@/components/ProfileCard";
import { classicTerms, describeDetail } from "@/server/narrative/detail";
import { describeTodayMe, describeTodayWith, todayKST } from "@/server/daily";
import { SourceDataForm } from "@/components/SourceDataForm";
import { getDerivedProfile, getDisplayName, getShowClassicTerms, summarizeProfile } from "@/server/profile";
import { getOwnSourceData } from "@/server/source-data";
import { getOrCreateOpenToken } from "@/server/edges";
import { MyLink } from "@/components/MyLink";
import { baseUrl, openLinkMessage } from "@/lib/base-url";

export default async function MePage(props: PageProps<"/me">) {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/me");
  const sp = await props.searchParams;
  const editing = sp.edit === "1";

  const [profile, name, own] = await Promise.all([
    getDerivedProfile(userId), getDisplayName(userId), getOwnSourceData(userId),
  ]);

  if (!profile || editing) {
    return (
      <section className="pt-8">
        <h1 className="text-2xl font-bold tracking-tight">{profile ? "내 정보 고치기" : "내 카드 만들기"}</h1>
        <p className="text-ink-2 text-sm mt-2 mb-8">입력한 정보는 나만 볼 수 있어요.</p>
        <SourceDataForm action={saveMyInfo} initial={own} initialDisplayName={name === "이름 없음" ? "" : name}
          submitLabel={profile ? "저장하기" : "카드 만들기"} />
        {profile && <Link href="/me" className="block mt-6 text-sm text-ink-3">취소</Link>}
      </section>
    );
  }

  const openUrl = `${await baseUrl()}/u/${await getOrCreateOpenToken(userId)}`;
  const summary = summarizeProfile(profile);
  const showClassic = await getShowClassicTerms(userId);
  const date = todayKST();
  const [todayMe, todayWith] = [describeTodayMe(profile, date), await describeTodayWith(userId, profile, date)];
  return (
    <section className="pt-8 grid gap-6">
      <ProfileCard name={name} summary={summary} />
      <ProfileDetailCard detail={describeDetail(profile, summary.nature.image, summary.nature.season)} classic={showClassic ? classicTerms(profile) : null} showClassic={showClassic} />
      <TodayCard me={todayMe} withOthers={todayWith} />
      <MyLink url={openUrl} message={openLinkMessage(name)} />
      <div className="card p-5">
        <h3 className="font-semibold">한 사람에게만 보내고 싶다면</h3>
        <p className="text-sm text-ink-2 mt-1">이름과 관계를 정해 그 사람만 열 수 있는 초대 링크를 만들 수도 있어요.</p>
        <div className="mt-4 flex gap-2">
          <Link href="/people/new" className="btn btn-ghost">전용 초대 만들기</Link>
          <Link href="/people" className="btn btn-ghost">내 사이 보기</Link>
        </div>
      </div>
      <div className="flex items-center gap-4 text-sm text-ink-3">
        <Link href="/me?edit=1" className="hover:text-ink">내 정보 고치기</Link>
        <form action={deleteMyInfo}><button className="hover:text-warm">내 정보 삭제</button></form>
        <form action={signOutAction} className="ml-auto"><button className="hover:text-ink">로그아웃</button></form>
      </div>
    </section>
  );
}
