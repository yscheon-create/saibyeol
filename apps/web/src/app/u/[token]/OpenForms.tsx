"use client";
import { useActionState } from "react";
import { openViaLink, openViaLinkExisting } from "@/app/actions";
import { SourceDataForm } from "@/components/SourceDataForm";
import { TypePicker } from "@/components/TypePicker";

/** 카드가 이미 있는 사람: 유형만 고른다 */
export function OpenExistingForm({ token, ownerName, myName }: { token: string; ownerName: string; myName: string }) {
  const [state, action, pending] = useActionState(openViaLinkExisting, undefined);
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="token" value={token} />
      <div>
        <span className="label">{ownerName}님과 어떤 사이인가요? <span className="text-ink-3 font-normal">여러 개 가능</span></span>
        <TypePicker />
      </div>
      <p className="text-sm text-ink-2">이미 내 카드가 있어요. <b>{myName}</b>(으)로 사이를 열어요.</p>
      {state?.error && <p className="text-sm text-warm">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? "잠시만요…" : `${ownerName}님과의 사이 열기`}</button>
    </form>
  );
}

/** 카드가 없는 사람: 유형 + 본인 정보를 한 폼에서 */
export function OpenNewForm({ token, ownerName, initialDisplayName }: { token: string; ownerName: string; initialDisplayName: string }) {
  return (
    <SourceDataForm
      action={openViaLink}
      hidden={{ token }}
      initialDisplayName={initialDisplayName}
      submitLabel={`입력하고 ${ownerName}님과의 사이 열기`}
      extraFields={
        <div>
          <span className="label">{ownerName}님과 어떤 사이인가요? <span className="text-ink-3 font-normal">여러 개 가능</span></span>
          <TypePicker />
        </div>
      }
    />
  );
}
