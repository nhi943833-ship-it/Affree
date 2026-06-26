"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { type Lang, tr } from "@/lib/i18n";
import { albumForProduct, trackEmbedSrc } from "@/lib/music-albums";

/**
 * Modal album nhạc: bấm 1 album ở mục "Nhạc bản quyền" → hiện danh sách bài hát trong album,
 * mỗi bài bấm là nghe được (nhúng YouTube). Bài chưa có ID riêng → phát theo playlist.
 */
export function AlbumModal({ product, lang, onClose }: { product: Product; lang: Lang; onClose: () => void }) {
  const album = albumForProduct(product);
  const [current, setCurrent] = useState<number | null>(null);
  const t = (vi: string, vars?: Record<string, string | number>) => tr(lang, vi, vars);

  return (
    <div
      className="fixed inset-0 z-[2200] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header album */}
        <div className="flex items-center gap-3 bg-gradient-to-br from-rose-500 to-fuchsia-600 p-4 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {product.image && (
            <img
              src={product.image}
              alt=""
              className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-white/30"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/80">
              {t("Album")} · {product.brand}
            </p>
            <h2 className="truncate text-base font-bold leading-tight">{product.name}</h2>
            <p className="mt-0.5 text-[11px] text-white/80">
              {t("{n} bài hát", { n: album.tracks.length })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Đóng")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/90 transition hover:bg-white/20"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Trình phát: chỉ tải iframe khi đã chọn bài (tránh tự phát ồn khi mở) */}
        {current !== null ? (
          <div className="aspect-video w-full bg-black">
            <iframe
              key={current}
              src={trackEmbedSrc(album.tracks[current], album)}
              title={album.tracks[current].title}
              className="h-full w-full"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              loading="lazy"
            />
          </div>
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-slate-50 px-4 text-center text-sm text-slate-400">
            {t("Chọn một bài để nghe ♫")}
          </div>
        )}

        {/* Danh sách bài hát */}
        <ul className="flex-1 overflow-y-auto py-1">
          {album.tracks.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-slate-400">{t("Album chưa có bài hát.")}</li>
          ) : (
            album.tracks.map((tk, i) => {
              const active = current === i;
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => setCurrent(i)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition ${
                      active ? "bg-rose-50 text-rose-700" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${active ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-500"}`}>
                      {active ? "▶" : i + 1}
                    </span>
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="line-clamp-2">{tk.title}</span>
                      {!tk.videoId && (
                        <span className="mt-0.5 block text-[10px] font-medium text-amber-500">
                          {t("phát theo danh sách")}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
