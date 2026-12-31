import { CopyLink } from "@/components/CopyLink";
import { rotateMyLink } from "@/app/actions";

/** 내 열린 링크 카드. 내 카드 화면 맨 위 근처와 관계 목록 맨 위에 쓴다. */
export function MyLink({ url, message, compact = false }: { url: string; message: string; compact?: boolean }) {
  return (
    <div className="card p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">내 링크</h3>
        {!compact && (
          <form action={rotateMyLink}>
            <button className="text-xs text-ink-3 hover:text-warm" title="이전 링크는 더 이상 열리지 않아요">새 링크 발급</button>
          </form>
        )}
      </div>
      <p className="text-sm text-ink-2 mt-1 leading-relaxed">
        단톡방이나 프로필에 한 번 올려두면, 여는 사람마다 나와 어떤 사이인지 고르고 들어와요. 내가 확인해야 열리니까 모르는 사람은 걱정 없어요.
      </p>
      <div className="mt-4"><CopyLink url={url} message={message} /></div>
    </div>
  );
}
