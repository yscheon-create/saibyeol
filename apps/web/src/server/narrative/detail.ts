// "나의 결 자세히" — 프로필 카드의 펼쳐 보는 섹션. 명리 용어 없이 다섯 기운의 분포와 그 의미를 쓴다.
// 문장은 초안이며 기획자가 다듬는다. 원천정보는 받지 않는다.
import type { DerivedProfile } from "@saibyeol/engine-saju";

type Element = DerivedProfile["dayMaster"]["element"];

export const ELEMENT_LABEL: Record<Element, string> = { wood: "나무", fire: "불", earth: "흙", metal: "쇠", water: "물" };
const ORDER: Element[] = ["wood", "fire", "earth", "metal", "water"];

/** 넘치는 기운: 강점 한 문장 + 과할 때 한 문장 */
const EXCESS: Record<Element, { strength: string; excess: string }> = {
  wood: { strength: "시작하고 키우는 힘이 큽니다. 새로운 일 앞에서 먼저 움직이고, 막히면 돌아서라도 길을 냅니다.", excess: "다만 벌여놓은 것이 많아지면 마무리가 뒤로 밀리고, 멈추라는 말을 공격으로 듣기 쉽습니다." },
  fire: { strength: "밝히고 움직이게 하는 힘이 큽니다. 함께 있으면 분위기가 살고, 표현이 분명해서 오해가 적습니다.", excess: "다만 달아오른 만큼 식는 것도 빨라서, 꾸준함이 필요한 일에서는 스스로 페이스를 정해두는 게 좋습니다." },
  earth: { strength: "품고 버티는 힘이 큽니다. 흔들리는 상황에서 중심을 잡고, 사람들이 기대는 자리가 됩니다.", excess: "다만 변화 앞에서 너무 오래 제자리를 지키면 답답함으로 비칠 수 있어, 가끔은 먼저 움직여 보는 게 좋습니다." },
  metal: { strength: "정리하고 결정하는 힘이 큽니다. 기준이 또렷해서 막힌 일에 길을 내고, 약속을 지킵니다.", excess: "다만 기준이 날카로워질 때 주변이 긴장할 수 있어, 아닌 것을 말하기 전에 맞는 것을 먼저 말해보는 게 좋습니다." },
  water: { strength: "읽고 스며드는 힘이 큽니다. 상황과 사람을 빨리 파악하고, 경험을 지혜로 바꾸는 데 능합니다.", excess: "다만 생각이 깊어질수록 결정이 늦어지고 혼자 고이는 시간이 길어질 수 있어, 정리된 것부터 꺼내보는 게 좋습니다." },
};

/** 모자란 기운: 무엇을 그리워하는가 + 누가·무엇이 채워주는가 */
const LACK: Record<Element, { longing: string; filled: string }> = {
  wood: { longing: "새로 시작할 계기와 자라날 방향이 잘 보이지 않을 때 힘이 빠지기 쉽습니다.", filled: "먼저 제안하고 끌어주는 사람, 작은 시작이라도 함께해 주는 사람 곁에서 결이 살아납니다." },
  fire: { longing: "응원과 인정이 적을 때 스스로를 의심하기 쉽습니다.", filled: "따뜻하게 알아봐 주는 사람, 잘한 것을 말로 해주는 사람 곁에서 본래의 힘이 나옵니다." },
  earth: { longing: "안심하고 머물 자리가 없을 때 불안이 커지기 쉽습니다.", filled: "변하지 않고 자리를 지켜주는 사람, 약속을 지키는 환경에서 뿌리를 내립니다." },
  metal: { longing: "기준이 흐릿하고 결정이 미뤄질 때 답답함이 쌓이기 쉽습니다.", filled: "분명하게 선을 그어주는 사람, 결정을 대신 짊어져 주는 사람 곁에서 편안해집니다." },
  water: { longing: "쉬어가며 생각을 정리할 시간이 없을 때 지치기 쉽습니다.", filled: "조용히 들어주는 사람, 혼자 있는 시간을 허락하는 환경에서 깊이를 되찾습니다." },
};

export interface ElementBar { element: Element; label: string; share: number; strongest: boolean; weakest: boolean }
export interface ProfileDetail {
  bars: ElementBar[];
  seasonLine: string;
  excess: { label: string; text: string };
  lack: { label: string; text: string };
}

export function describeDetail(p: DerivedProfile, natureImage: string, season: string): ProfileDetail {
  const total = ORDER.reduce((s, e) => s + p.elements[e], 0) || 1;
  const me = p.dayMaster.element;
  const others = ORDER.filter((e) => e !== me);
  const strongest = others.reduce((m, e) => (p.elements[e] > p.elements[m] ? e : m));
  const weakest = others.reduce((m, e) => (p.elements[e] < p.elements[m] ? e : m));
  return {
    bars: ORDER.map((e) => ({
      element: e, label: ELEMENT_LABEL[e], share: Math.round((p.elements[e] / total) * 100),
      strongest: e === strongest, weakest: e === weakest,
    })),
    seasonLine: `${season}에 태어난 ${natureImage}`,
    excess: { label: `넘치는 기운 · ${ELEMENT_LABEL[strongest]}`, text: `${EXCESS[strongest].strength} ${EXCESS[strongest].excess}` },
    lack: { label: `모자란 기운 · ${ELEMENT_LABEL[weakest]}`, text: `${LACK[weakest].longing} ${LACK[weakest].filled}` },
  };
}

// ───────────────────────── 원래 용어로 보기 (본인 화면에만) ─────────────────────────

const TEN_GOD_LABEL: Record<string, string> = {
  bijian: "비견", geopjae: "겁재", siksin: "식신", sanggwan: "상관", pyeonjae: "편재",
  jeongjae: "정재", pyeongwan: "편관", jeonggwan: "정관", pyeonin: "편인", jeongin: "정인",
};
const ELEMENT_HANJA: Record<Element, string> = { wood: "木", fire: "火", earth: "土", metal: "金", water: "水" };

export interface ClassicTerms {
  pillars: { label: string; value: string }[];
  elements: { label: string; value: number }[];
  tenGods: { label: string; value: number }[];
}

/** 네 기둥·오행·십신 분포. 생년월일을 거의 복원할 수 있으므로 본인 화면 밖으로 내보내지 않는다. */
export function classicTerms(p: DerivedProfile): ClassicTerms {
  const gz = (x: { stem: string; branch: string } | null) => (x ? `${x.stem}${x.branch}` : "— (출생시간 없음)");
  return {
    pillars: [
      { label: "年", value: gz(p.pillars.year) }, { label: "月", value: gz(p.pillars.month) },
      { label: "日", value: gz(p.pillars.day) }, { label: "時", value: gz(p.pillars.hour) },
    ],
    elements: ORDER.map((e) => ({ label: `${ELEMENT_HANJA[e]} ${ELEMENT_LABEL[e]}`, value: p.elements[e] })),
    tenGods: Object.entries(p.tenGods).filter(([, v]) => v > 0).map(([k, v]) => ({ label: TEN_GOD_LABEL[k] ?? k, value: v })),
  };
}
