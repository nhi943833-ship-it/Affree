"use client";

import { useState } from "react";

/**
 * Widget "Nhạc bản quyền" nổi ở góc dưới–phải: nhúng các ca khúc của Khúc Chạm Channel
 * (playlist RDAMVMrRZsSbzqOYI). Bài có videoId → nhúng riêng từng bài; bài chưa có ID
 * → phát theo cả danh sách (radio) cho tới khi bổ sung link riêng.
 *
 * Nguồn: https://music.youtube.com/watch?v=aKNusg0Fh7w&list=RDAMVMrRZsSbzqOYI
 */
const PLAYLIST_ID = "RDAMVMrRZsSbzqOYI";
/** Hạt giống playlist (dùng để phát cả danh sách khi 1 bài chưa có ID riêng). */
const SEED_ID = "rRZsSbzqOYI";

type Track = { title: string; videoId?: string };

const TRACKS: Track[] = [
  { title: "Cùng lắng nghe ca khúc chủ đề của Album Khúc Chạm", videoId: "rRZsSbzqOYI" },
  { title: "One Touch | Mỗi Ngày Đều Đáng Để Ghi Nhớ" },
  { title: "Bóng Đá Và Hòa Bình | Khi trái bóng lăn" },
  { title: "One Touch | Khúc Chạm | Vincent Phan", videoId: "aKNusg0Fh7w" },
];

function srcFor(track: Track): string {
  // Bài có ID riêng → nhúng đúng bài (autoplay sau khi user bấm = có cử chỉ người dùng).
  if (track.videoId) {
    return `https://www.youtube.com/embed/${track.videoId}?autoplay=1&rel=0&modestbranding=1`;
  }
  // Chưa có ID → phát cả radio playlist (bài này nằm trong hàng chờ).
  return `https://www.youtube.com/embed/${SEED_ID}?list=${PLAYLIST_ID}&autoplay=1&rel=0&modestbranding=1`;
}

export function MusicWidget() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Mở trình phát Nhạc bản quyền"
        title="Nhạc bản quyền — Khúc Chạm"
        className="fixed bottom-20 right-4 z-[1600] flex h-12 items-center gap-2 rounded-full bg-gradient-to-br from-rose-500 to-fuchsia-600 px-4 text-white shadow-lg ring-1 ring-black/5 transition hover:scale-105 active:scale-95"
      >
        <span className="animate-pulse text-lg leading-none">🎵</span>
        <span className="text-sm font-semibold">Nhạc bản quyền</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-20 right-4 z-[1600] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
      {/* Thanh tiêu đề */}
      <div className="flex items-center justify-between gap-2 bg-gradient-to-br from-rose-500 to-fuchsia-600 px-3 py-2 text-white">
        <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold">
          <span className="text-base leading-none">🎵</span>
          <span className="truncate">Nhạc bản quyền · Khúc Chạm</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Thu nhỏ"
          title="Thu nhỏ"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/90 transition hover:bg-white/20"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M5 12h14" />
          </svg>
        </button>
      </div>

      {/* Trình phát: chỉ tải iframe khi đã chọn bài (tránh tự phát ồn khi mở) */}
      {current !== null ? (
        <div className="aspect-video w-full bg-black">
          <iframe
            key={current}
            src={srcFor(TRACKS[current])}
            title={TRACKS[current].title}
            className="h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center bg-slate-50 px-4 text-center text-xs text-slate-400">
          Chọn một bài bên dưới để nghe ♫
        </div>
      )}

      {/* Danh sách bài */}
      <ul className="max-h-44 overflow-y-auto py-1">
        {TRACKS.map((tr, i) => {
          const active = current === i;
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                className={`flex w-full items-start gap-2 px-3 py-2 text-left text-xs transition ${
                  active ? "bg-rose-50 text-rose-700" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className={`mt-0.5 shrink-0 ${active ? "text-rose-500" : "text-slate-400"}`}>
                  {active ? "▶" : `${i + 1}.`}
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="line-clamp-2">{tr.title}</span>
                  {!tr.videoId && (
                    <span className="mt-0.5 block text-[10px] font-medium text-amber-500">
                      phát theo danh sách
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
