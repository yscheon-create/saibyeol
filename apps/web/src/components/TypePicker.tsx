// 관계 유형 선택. 상대 등록·열린 링크·확인 화면에서 같이 쓴다.
export const TYPE_OPTIONS = [
  ["family", "가족", "부모·자녀·형제자매·배우자"],
  ["friend", "친구", "오랜 친구, 최근 친해진 사람"],
  ["romance", "연인", "사귀는 사이, 썸, 배우자"],
  ["coworker", "직장동료", "같은 팀, 자주 협업하는 사람"],
] as const;

export function TypePicker({ defaultChecked = [], name = "types" }: { defaultChecked?: readonly string[]; name?: string }) {
  return (
    <div className="grid gap-2">
      {TYPE_OPTIONS.map(([v, label, desc]) => (
        <label key={v} className="card p-4 flex items-start gap-3 cursor-pointer has-[:checked]:border-ink">
          <input type="checkbox" name={name} value={v} className="mt-1" defaultChecked={defaultChecked.includes(v)} />
          <span>
            <span className="font-semibold">{label}</span>
            <span className="block text-xs text-ink-3 mt-0.5">{desc}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
