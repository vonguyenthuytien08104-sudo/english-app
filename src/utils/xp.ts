export interface XpStageInfo {
  level: number;
  stageIndex: number; // 0..5
  title: string;
  subtitle: string;
  minXp: number;
  nextXp: number | null;
  currentInLevel: number;
  neededForNext: number;
  progressPct: number;
  isMaxLevel: boolean;
}

export const XP_STAGES: Array<{
  level: number;
  title: string;
  subtitle: string;
  minXp: number;
}> = [
  {
    level: 1,
    title: 'Hạt mầm Mochi',
    subtitle: 'Bắt đầu gieo những từ vựng đầu tiên mỗi ngày!',
    minXp: 0,
  },
  {
    level: 2,
    title: 'Chồi non xanh',
    subtitle: 'Mầm xanh đã nhú — tiếp tục tưới bằng thẻ từ nhé!',
    minXp: 100,
  },
  {
    level: 3,
    title: 'Cây non vươn nắng',
    subtitle: 'Thân cây đã cứng cáp, vốn từ đang lớn từng ngày!',
    minXp: 250,
  },
  {
    level: 4,
    title: 'Cây tán sum suê',
    subtitle: 'Tán lá xanh mát — bạn đã tạo thành thói quen học cực tốt!',
    minXp: 500,
  },
  {
    level: 5,
    title: 'Cây nở hoa anh đào',
    subtitle: 'Những bông hoa từ vựng đầu tiên đã bung nở rực rỡ!',
    minXp: 900,
  },
  {
    level: 6,
    title: 'Đại thụ tri thức',
    subtitle: 'Cây tri thức kết trái vàng — phong độ giao tiếp xuất sắc!',
    minXp: 1500,
  },
];

export function getXpStageInfo(xp: number): XpStageInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let stageIndex = 0;
  for (let i = XP_STAGES.length - 1; i >= 0; i--) {
    if (safeXp >= XP_STAGES[i].minXp) {
      stageIndex = i;
      break;
    }
  }
  const current = XP_STAGES[stageIndex];
  const next = XP_STAGES[stageIndex + 1] ?? null;

  if (!next) {
    return {
      level: current.level,
      stageIndex,
      title: current.title,
      subtitle: current.subtitle,
      minXp: current.minXp,
      nextXp: null,
      currentInLevel: safeXp - current.minXp,
      neededForNext: 0,
      progressPct: 100,
      isMaxLevel: true,
    };
  }

  const span = next.minXp - current.minXp;
  const currentInLevel = safeXp - current.minXp;
  const progressPct = Math.min(100, Math.max(0, Math.round((currentInLevel / span) * 100)));

  return {
    level: current.level,
    stageIndex,
    title: current.title,
    subtitle: current.subtitle,
    minXp: current.minXp,
    nextXp: next.minXp,
    currentInLevel,
    neededForNext: next.minXp - safeXp,
    progressPct,
    isMaxLevel: false,
  };
}
