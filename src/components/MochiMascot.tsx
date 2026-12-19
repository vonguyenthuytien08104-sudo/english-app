import { useState } from 'react';

export type MochiMood = 'happy' | 'cheer' | 'thinking' | 'proud' | 'sleepy' | 'excited';

interface MochiMascotProps {
  mood?: MochiMood;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  message?: string;
  interactive?: boolean;
  className?: string;
}

const MOCHI_QUOTES = [
  'Mochi tin bạn làm được! Học 5 phút thôi cũng tiến bộ lắm rồi!',
  'Mỗi từ mới là thêm một chiếc lá cho Cây XP của chúng mình!',
  'Chơi Bắn bong bóng hoặc Con đường mây để nhớ từ siêu lâu nha!',
  'Lưu từ hay quên vào Bộ thẻ cá nhân để Mochi nhắc bạn ôn lại nhé!',
  'Cố lên nào! Đọc to theo loa 0.75x để quen khẩu hình Mỹ nhé!',
  'Tuyệt vời ông mặt trời! Hôm nay bạn thật chăm chỉ!',
];

const SIZE_MAP = {
  xs: 'h-10 w-10',
  sm: 'h-14 w-14',
  md: 'h-20 w-20',
  lg: 'h-28 w-28',
};

export function MochiMascot({
  mood = 'happy',
  size = 'md',
  message,
  interactive = false,
  className = '',
}: MochiMascotProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [bouncing, setBouncing] = useState(false);

  const handleTap = () => {
    if (!interactive) return;
    setBouncing(true);
    setQuoteIdx((i) => (i + 1) % MOCHI_QUOTES.length);
    window.setTimeout(() => setBouncing(false), 520);
  };

  const activeMessage = message ?? (interactive ? MOCHI_QUOTES[quoteIdx] : undefined);

  const svg = (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${SIZE_MAP[size]} select-none transition-transform duration-300 ${
        bouncing ? 'scale-110 -translate-y-1.5' : 'animate-mochi-float'
      }`}
      aria-hidden="true"
    >
      {/* Soft Ground Shadow */}
      <ellipse cx="60" cy="108" rx="34" ry="7" fill="#0F172A" fillOpacity="0.12" />

      {/* Sprout Leaf on Head */}
      <path
        d="M60 28C60 20 58 14 55 10"
        stroke="#16A34A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M59 22C50 18 46 11 52 7C58 4 63 11 60 22Z"
        fill="#22C55E"
        stroke="#15803D"
        strokeWidth="2.2"
      />
      <path
        d="M60 21C69 17 75 11 70 6C65 2 59 9 60 21Z"
        fill="#4ADE80"
        stroke="#15803D"
        strokeWidth="2.2"
      />

      {/* Sparkles for cheer / excited / proud */}
      {(mood === 'cheer' || mood === 'excited' || mood === 'proud') && (
        <>
          <path
            d="M16 32L18.5 26L21 32L27 34.5L21 37L18.5 43L16 37L10 34.5L16 32Z"
            fill="#F59E0B"
          />
          <path
            d="M101 24L103 19.5L105 24L109.5 26L105 28L103 32.5L101 28L96.5 26L101 24Z"
            fill="#FF6B35"
          />
        </>
      )}

      {/* Squishy Mochi Body */}
      <path
        d="M20 74C20 45 36 27 60 27C84 27 100 45 100 74C100 94 87 104 60 104C33 104 20 94 20 74Z"
        fill="#FFF9F2"
        stroke="#4A3728"
        strokeWidth="3.5"
      />
      {/* Warm Cream Belly Shading */}
      <path
        d="M27 81C32 95 45 101 60 101C75 101 88 95 93 81C86 90 74 94 60 94C46 94 34 90 27 81Z"
        fill="#FFE8D6"
      />
      {/* Gloss Highlight */}
      <ellipse
        cx="41"
        cy="43"
        rx="8"
        ry="4.5"
        transform="rotate(-24 41 43)"
        fill="#FFFFFF"
        fillOpacity="0.85"
      />

      {/* Little Paws */}
      {mood === 'cheer' || mood === 'excited' ? (
        <>
          <path
            d="M23 66C14 58 14 49 21 47C26 45 30 51 29 59"
            fill="#FFF9F2"
            stroke="#4A3728"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M97 66C106 58 106 49 99 47C94 45 90 51 91 59"
            fill="#FFF9F2"
            stroke="#4A3728"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <ellipse
            cx="24"
            cy="77"
            rx="6"
            ry="4.5"
            transform="rotate(-15 24 77)"
            fill="#FFF9F2"
            stroke="#4A3728"
            strokeWidth="3"
          />
          <ellipse
            cx="96"
            cy="77"
            rx="6"
            ry="4.5"
            transform="rotate(15 96 77)"
            fill="#FFF9F2"
            stroke="#4A3728"
            strokeWidth="3"
          />
        </>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="36" cy="72" rx="7.5" ry="4.8" fill="#FF9A8B" fillOpacity="0.65" />
      <ellipse cx="84" cy="72" rx="7.5" ry="4.8" fill="#FF9A8B" fillOpacity="0.65" />

      {/* Eyes by Mood */}
      {mood === 'cheer' || mood === 'proud' ? (
        <>
          <path
            d="M39 62C42 57 47 57 50 62"
            stroke="#3B291E"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M70 62C73 57 78 57 81 62"
            stroke="#3B291E"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </>
      ) : mood === 'sleepy' ? (
        <>
          <path d="M39 63H49" stroke="#3B291E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M71 63H81" stroke="#3B291E" strokeWidth="3.2" strokeLinecap="round" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <circle cx="44" cy="61" r="4.6" fill="#3B291E" />
          <circle cx="45.5" cy="59.3" r="1.6" fill="#FFFFFF" />
          <circle cx="76" cy="59" r="4.6" fill="#3B291E" />
          <circle cx="77.5" cy="57.3" r="1.6" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <circle cx="44" cy="61" r="5" fill="#3B291E" />
          <circle cx="45.8" cy="59.2" r="1.8" fill="#FFFFFF" />
          <circle cx="76" cy="61" r="5" fill="#3B291E" />
          <circle cx="77.8" cy="59.2" r="1.8" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth by Mood */}
      {mood === 'excited' || mood === 'cheer' ? (
        <path
          d="M52 70C54 78 66 78 68 70Z"
          fill="#FF6B57"
          stroke="#3B291E"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : mood === 'thinking' ? (
        <path
          d="M56 73C58 71 62 71 64 73"
          stroke="#3B291E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : mood === 'sleepy' ? (
        <circle cx="60" cy="73" r="3" fill="#FF9A8B" stroke="#3B291E" strokeWidth="2.4" />
      ) : (
        <path
          d="M53 70C55.5 74.5 64.5 74.5 67 70"
          stroke="#3B291E"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );

  if (!activeMessage) {
    return interactive ? (
      <button
        type="button"
        onClick={handleTap}
        title="Chạm vào Mochi để nhận lời cổ vũ!"
        className={`inline-flex items-center justify-center focus:outline-none ${className}`}
      >
        {svg}
      </button>
    ) : (
      <div className={`inline-flex items-center justify-center ${className}`}>{svg}</div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {interactive ? (
        <button
          type="button"
          onClick={handleTap}
          title="Chạm vào Mochi để nghe thêm lời cổ vũ!"
          className="shrink-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        >
          {svg}
        </button>
      ) : (
        <div className="shrink-0">{svg}</div>
      )}
      <div className="ff-speech-bubble relative rounded-2xl border border-orange-200/90 bg-white px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-slate-700 shadow-xs sm:text-sm">
        <span className="font-extrabold text-orange-600">Mochi: </span>
        {activeMessage}
      </div>
    </div>
  );
}
