import type { PlacementLevel, PlacementResult } from '../types/learning';

export interface PlacementQuestion {
  id: string;
  levelTag: PlacementLevel;
  skillLabel: string;
  audioText?: string;
  prompt: string;
  subPrompt?: string;
  options: string[];
  correctIndex: number;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pt-1',
    levelTag: 'A0',
    skillLabel: 'Từ vựng cơ bản',
    prompt: 'Câu "Nice to meet you" có nghĩa là gì?',
    options: ['Tạm biệt bạn', 'Rất vui được gặp bạn', 'Xin lỗi tôi đến muộn', 'Bạn sống ở đâu?'],
    correctIndex: 1,
  },
  {
    id: 'pt-2',
    levelTag: 'A0',
    skillLabel: 'Động từ To Be',
    prompt: 'Chọn từ đúng để điền vào chỗ trống: "She ___ a teacher."',
    options: ['am', 'are', 'is', 'be'],
    correctIndex: 2,
  },
  {
    id: 'pt-3',
    levelTag: 'A1',
    skillLabel: 'Thì Hiện tại đơn',
    prompt: 'Chọn câu ĐÚNG ngữ pháp nói về thói quen hằng ngày:',
    options: [
      'He drink coffee every morning.',
      'He drinks coffee every morning.',
      'He is drink coffee every morning.',
      'He drinking coffee every morning.',
    ],
    correctIndex: 1,
  },
  {
    id: 'pt-4',
    levelTag: 'A1',
    skillLabel: 'Ghép câu hỏi cơ bản',
    prompt: 'Bạn muốn hỏi "Bạn có thích trà không?", chọn câu đúng:',
    options: [
      'Are you like tea?',
      'Do you like tea?',
      'You like tea do?',
      'Does you like tea?',
    ],
    correctIndex: 1,
  },
  {
    id: 'pt-5',
    levelTag: 'A1',
    skillLabel: 'Nghe hiểu cơ bản',
    audioText: 'Excuse me, how much is this coffee?',
    prompt: 'Bấm loa nghe câu tiếng Anh và chọn nghĩa đúng nhất:',
    subPrompt: 'Nhấn nút loa bên dưới để nghe phát âm tiếng Mỹ',
    options: [
      'Cho hỏi, ly cà phê này bao nhiêu tiền?',
      'Cho hỏi, quán cà phê ở đâu?',
      'Tôi muốn một ly cà phê nóng.',
      'Cà phê hôm nay rất ngon.',
    ],
    correctIndex: 0,
  },
  {
    id: 'pt-6',
    levelTag: 'A2',
    skillLabel: 'Thì Quá khứ đơn',
    prompt: 'Điền động từ đúng cho hành động đã xảy ra hôm qua: "Yesterday, I ___ to the beach."',
    options: ['go', 'goes', 'went', 'going'],
    correctIndex: 2,
  },
  {
    id: 'pt-7',
    levelTag: 'A2',
    skillLabel: 'Thì Tương lai & Kế hoạch',
    prompt: 'Chọn câu đúng nói về dự định cuối tuần tới:',
    options: [
      'I am going to visit my parents this weekend.',
      'I went visit my parents this weekend.',
      'I going visit my parents this weekend.',
      'I am visit my parents this weekend.',
    ],
    correctIndex: 0,
  },
  {
    id: 'pt-8',
    levelTag: 'B1',
    skillLabel: 'Phản xạ giao tiếp',
    audioText: 'Would you mind repeating that a little slower?',
    prompt: 'Nghe câu tiếng Anh trên — người nói đang muốn điều gì?',
    subPrompt: 'Nhấn nút loa để nghe tình huống giao tiếp thực tế',
    options: [
      'Họ muốn bạn nói nhanh hơn',
      'Họ nhờ bạn nhắc lại chậm hơn một chút',
      'Họ muốn kết thúc cuộc trò chuyện',
      'Họ đang hỏi đường đi ra ga tàu',
    ],
    correctIndex: 1,
  },
];

export function evaluatePlacement(score: number, total: number): PlacementResult {
  let level: PlacementLevel = 'A0';
  let recommendedStartWeek = 1;
  let isAbsoluteBeginner = false;

  if (score <= 2) {
    level = 'A0';
    recommendedStartWeek = 1;
    isAbsoluteBeginner = true;
  } else if (score <= 5) {
    level = 'A1';
    recommendedStartWeek = 1;
  } else if (score <= 7) {
    level = 'A2';
    recommendedStartWeek = 5;
  } else {
    level = 'B1';
    recommendedStartWeek = 9;
  }

  return {
    level,
    score,
    total,
    completedAt: new Date().toISOString(),
    recommendedStartWeek,
    isAbsoluteBeginner,
  };
}

export const PLACEMENT_PROFILES: Record<
  PlacementLevel,
  {
    title: string;
    badge: string;
    description: string;
    planBullets: string[];
  }
> = {
  A0: {
    title: 'Mới bắt đầu từ con số 0 (A0)',
    badge: 'Trình độ A0 · Xây gốc',
    description:
      'Đừng lo! Hệ thống đã tự động bật tốc độ đọc chậm 0.75x, phiên âm bồi tiếng Việt nổi bật và sắp xếp lộ trình Ngữ pháp ghép câu từ Bài 1 giống như học tại trung tâm.',
    planBullets: [
      'Học bài bản từ Cấu trúc ghép câu S + V + O → To Be → Thì Hiện tại đơn → Quá khứ đơn.',
      'Bắt đầu Lộ trình 6 tháng từ Tuần 1 (Chào hỏi & Giới thiệu bản thân).',
      'Mỗi ngày luyện 5 phút Phản xạ & Phát âm qua Micro ở tốc độ chậm.',
    ],
  },
  A1: {
    title: 'Nền tảng cơ bản (A1)',
    badge: 'Trình độ A1 · Củng cố nền',
    description:
      'Bạn đã nhận diện được vài từ cơ bản nhưng cần nắm chắc cách chia thì Hiện tại đơn, Quá khứ đơn và phản xạ nói thành câu hoàn chỉnh.',
    planBullets: [
      'Ôn nhanh Ngữ pháp Bài 3 (Hiện tại đơn) & Bài 5 (Quá khứ đơn).',
      'Bắt đầu từ Tuần 1–3 để luyện chuẩn nối âm Mỹ và nghe hiểu.',
      'Luyện Phản xạ Hỏi – Đáp 12 giây mỗi ngày để hết ngập ngừng.',
    ],
  },
  A2: {
    title: 'Giao tiếp cơ bản (A2)',
    badge: 'Trình độ A2 · Tình huống',
    description:
      'Bạn đã có nền tảng khá tốt! Hệ thống giữ mở sẵn từ Tuần 1 và gợi ý bạn rèn mạnh phản xạ giao tiếp tình huống, thì quá khứ và tương lai.',
    planBullets: [
      'Củng cố nhanh Thì Quá khứ đơn, Tương lai và Câu hỏi 5W1H.',
      'Tập trung Luyện Phản xạ nhanh 6 giây & Trợ lý AI Luyện nói.',
      'Chinh phục bài Test tuần ≥ 70 điểm để tiến nhanh lên Giai đoạn 2.',
    ],
  },
  B1: {
    title: 'Giao tiếp khá tự tin (B1)',
    badge: 'Trình độ B1 · Tăng tốc',
    description:
      'Xuất sắc! Bạn đã nắm vững ngữ pháp cơ bản. Hãy tập trung vào tốc độ phát âm chuẩn Mỹ 1.0x, luyện phản xạ 6 giây không nhìn chữ và các tình huống công sở.',
    planBullets: [
      'Bật chế độ Ẩn gợi ý chữ trong Phòng Luyện Phản xạ để ép bật tiếng Anh tự nhiên.',
      'Khám phá Giai đoạn 2 & 3 cùng chuyên ngành Tiếng Anh Văn phòng.',
      'Thử thách với Lộ trình Nâng cao (B2 → C1) khi sẵn sàng.',
    ],
  },
};
