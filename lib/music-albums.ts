// Dữ liệu album "Nhạc bản quyền" (One AI Production · Khúc Chạm Channel).
// Mỗi album = 1 product trong catalog (category "Nhạc", unit "Album"); ảnh product trỏ tới
// 1 video YouTube (img.youtube.com/vi/<ID>/…) → dùng ID đó làm KHOÁ ổn định (không phụ thuộc
// product_id của sheet có thể đổi). Danh sách bài lấy từ playlist của kênh:
//   https://www.youtube.com/@KhucChamChannel/playlists
//
// ⚠️ KHÔNG scrape được YouTube tự động (trang JS, không có API key). Track nào CHƯA có
// videoId riêng → phát theo cả playlist (radio) cho tới khi bổ sung link. Bổ sung bài: thêm
// { title, videoId } vào mảng tracks của album tương ứng.

import type { Product } from "@/lib/types";

export type MusicTrack = { title: string; videoId?: string };
export type MusicAlbum = { tracks: MusicTrack[]; playlistId?: string };

/** Khoá = video ID đại diện của album (suy từ ảnh product). */
const ALBUM_DATA: Record<string, MusicAlbum> = {
  // "Mùa hè sôi động" — Album chủ đề Khúc Chạm (đủ bài, lấy từ MusicWidget cũ).
  rRZsSbzqOYI: {
    playlistId: "RDAMVMrRZsSbzqOYI",
    tracks: [
      { title: "Cùng lắng nghe ca khúc chủ đề của Album Khúc Chạm", videoId: "rRZsSbzqOYI" },
      { title: "One Touch | Mỗi Ngày Đều Đáng Để Ghi Nhớ" },
      { title: "Bóng Đá Và Hòa Bình | Khi trái bóng lăn" },
      { title: "One Touch | Khúc Chạm | Vincent Phan", videoId: "aKNusg0Fh7w" },
    ],
  },
  // "Dự báo thời tiết và lời nhắn yêu thương" — TODO: bổ sung các bài còn lại của album.
  B7QWA7X8vH0: {
    tracks: [
      { title: "Dự báo thời tiết và lời nhắn yêu thương", videoId: "B7QWA7X8vH0" },
    ],
  },
  // "Mùa hè sôi động 2026" — TODO: bổ sung các bài còn lại của album.
  L5VrXT4QtZE: {
    tracks: [
      { title: "Mùa hè sôi động 2026", videoId: "L5VrXT4QtZE" },
    ],
  },
};

/** Lấy video ID đại diện từ ảnh product (img.youtube.com/vi/<ID>/…). */
export function albumVideoId(p: Product): string | undefined {
  const m = (p.image || "").match(/img\.youtube\.com\/vi\/([^/?#]+)/);
  return m ? m[1] : undefined;
}

/** Sản phẩm có phải album nhạc bản quyền không (để bấm vào mở danh sách bài thay vì mua). */
export function isMusicAlbum(p: Product): boolean {
  const cat = (p.category || "").normalize("NFC").trim();
  const unit = (p.unit || "").normalize("NFC").trim();
  return cat === "Nhạc" || unit === "Album" || !!ALBUM_DATA[albumVideoId(p) || ""];
}

/**
 * Danh sách bài của 1 album. Có dữ liệu khai báo → dùng; chưa có → fallback 1 bài = video
 * đại diện (vẫn nghe được), giữ tính năng hoạt động cho album mới thêm từ sheet.
 */
export function albumForProduct(p: Product): MusicAlbum {
  const vid = albumVideoId(p);
  const data = vid ? ALBUM_DATA[vid] : undefined;
  if (data) return data;
  return { tracks: vid ? [{ title: p.name, videoId: vid }] : [] };
}

/** URL nhúng YouTube cho 1 track (có ID riêng → đúng bài; chưa có → phát theo playlist/seed). */
export function trackEmbedSrc(track: MusicTrack, album: MusicAlbum): string {
  if (track.videoId) {
    return `https://www.youtube.com/embed/${track.videoId}?autoplay=1&rel=0&modestbranding=1`;
  }
  const seed = album.tracks.find((t) => t.videoId)?.videoId;
  if (album.playlistId && seed) {
    return `https://www.youtube.com/embed/${seed}?list=${album.playlistId}&autoplay=1&rel=0&modestbranding=1`;
  }
  return seed ? `https://www.youtube.com/embed/${seed}?autoplay=1&rel=0&modestbranding=1` : "";
}
