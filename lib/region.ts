/**
 * "Vùng" = cấp TỈNH/THÀNH (VN). Dùng để phân vùng dữ liệu: định vị ra tỉnh/thành nào thì
 * toàn hệ thống (sản phẩm + cửa hàng) chỉ bám theo vùng đó → giảm tải dữ liệu.
 *
 * Khoá vùng dạng "vn-hcm", "vn-hn"… (province key). Quốc gia ngoài VN → KHÔNG dùng region
 * (đã có bộ lọc theo quốc gia riêng), trả undefined để rơi về hành vi cũ.
 *
 * Tín hiệu suy vùng cho 1 cửa hàng, theo thứ tự ưu tiên:
 *   1) cột "tỉnh/thành" khai báo ở sheet stores (store.region) — chuẩn nhất khi team điền.
 *   2) tên tỉnh xuất hiện trong địa chỉ (regionFromText).
 *   3) toạ độ lat/lng rơi vào bbox tỉnh (chỉ TP.HCM có bbox chính xác lúc này).
 * Mở rộng tỉnh khác: thêm dòng vào VN_PROVINCES (token + bbox nếu có).
 */

export interface ProvinceDef {
  /** Khoá vùng, vd "vn-hcm". */
  key: string;
  /** Nhãn hiển thị, vd "TP.HCM". */
  label: string;
  /** Token nhận diện (đã bỏ dấu, viết thường) trong địa chỉ/sheet. */
  tokens: string[];
  /** Khung toạ độ [lonMin, latMin, lonMax, latMax] (ưu tiên khi có lat/lng). */
  bbox?: [number, number, number, number];
}

/**
 * Danh sách tỉnh/thành VN. Hiện chỉ TP.HCM có bbox chính xác (toàn bộ cửa hàng đang ở đây);
 * các tỉnh khác nhận theo TÊN trong địa chỉ/sheet. Bổ sung dần khi mở rộng dữ liệu.
 */
export const VN_PROVINCES: ProvinceDef[] = [
  {
    key: "vn-hcm",
    label: "TP.HCM",
    tokens: ["ho chi minh", "tp hcm", "tphcm", "tp.hcm", "sai gon", "saigon", "hcmc"],
    // Cùng vùng với HCM_VIEWBOX trong app/page.tsx: lon 106.30–107.05, lat 10.30–11.20.
    bbox: [106.3, 10.3, 107.05, 11.2],
  },
  { key: "vn-hn", label: "Hà Nội", tokens: ["ha noi", "hanoi"] },
  { key: "vn-dn", label: "Đà Nẵng", tokens: ["da nang", "danang"] },
  { key: "vn-bd", label: "Bình Dương", tokens: ["binh duong"] },
  { key: "vn-dna", label: "Đồng Nai", tokens: ["dong nai"] },
  { key: "vn-ct", label: "Cần Thơ", tokens: ["can tho"] },
  { key: "vn-hp", label: "Hải Phòng", tokens: ["hai phong"] },
  { key: "vn-khanhhoa", label: "Khánh Hòa", tokens: ["khanh hoa", "nha trang"] },
  { key: "vn-brvt", label: "Bà Rịa - Vũng Tàu", tokens: ["ba ria", "vung tau"] },
  { key: "vn-lamdong", label: "Lâm Đồng", tokens: ["lam dong", "da lat", "dalat"] },
];

const PROVINCE_BY_KEY: Record<string, ProvinceDef> = Object.fromEntries(
  VN_PROVINCES.map((p) => [p.key, p]),
);

/** Bỏ dấu + viết thường + gộp khoảng trắng để so khớp token. */
function norm(s: string | undefined): string {
  return (s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Suy vùng từ một đoạn text tự do (địa chỉ, ô tỉnh ở sheet…). Không khớp → undefined. */
export function regionFromText(text: string | undefined): string | undefined {
  const t = norm(text);
  if (!t) return undefined;
  for (const p of VN_PROVINCES) {
    if (p.tokens.some((tok) => t.includes(tok))) return p.key;
  }
  return undefined;
}

/** Suy vùng từ toạ độ (bbox tỉnh). Hiện chỉ TP.HCM có bbox. Ngoài bbox → undefined. */
export function regionFromLatLng(lat?: number, lng?: number): string | undefined {
  if (lat == null || lng == null) return undefined;
  for (const p of VN_PROVINCES) {
    if (!p.bbox) continue;
    const [lonMin, latMin, lonMax, latMax] = p.bbox;
    if (lng >= lonMin && lng <= lonMax && lat >= latMin && lat <= latMax) return p.key;
  }
  return undefined;
}

/**
 * Suy vùng cho 1 cửa hàng. Ưu tiên: cột region ở sheet → tên tỉnh trong địa chỉ → bbox lat/lng.
 * Trả undefined khi không xác định được (caller coi như "không thuộc vùng nào" → hiện mọi nơi
 * để an toàn, không vô tình giấu mất cửa hàng chưa gắn vùng).
 */
export function storeRegionKey(
  store: { region?: string; address?: string; lat?: number; lng?: number; online?: boolean } | undefined,
): string | undefined {
  if (!store) return undefined;
  if (store.online) return undefined; // nguồn online: không thuộc vùng vật lý, hiện ở mọi vùng
  if (store.region) {
    const fromKey = PROVINCE_BY_KEY[store.region.trim().toLowerCase()] ? store.region.trim().toLowerCase() : undefined;
    return fromKey || regionFromText(store.region);
  }
  return regionFromText(store.address) || regionFromLatLng(store.lat, store.lng);
}

/**
 * Suy vùng từ kết quả reverse-geocode (Nominatim address object) của VỊ TRÍ NGƯỜI DÙNG.
 * Chỉ áp cho VN; ngoài VN trả undefined (để dùng bộ lọc quốc gia sẵn có).
 */
export function regionFromGeoAddress(a: Record<string, string> | undefined): string | undefined {
  if (!a) return undefined;
  const cc = (a.country_code ?? "").toLowerCase();
  if (cc && cc !== "vn") return undefined;
  const blob = [a.state, a.city, a.region, a.county, a["ISO3166-2-lvl4"], a.town]
    .filter(Boolean)
    .join(" ");
  return regionFromText(blob);
}

/** Nhãn hiển thị của vùng (vd "vn-hcm" → "TP.HCM"). Không biết → trả chính khoá. */
export function regionLabel(key: string | undefined): string {
  if (!key) return "";
  return PROVINCE_BY_KEY[key]?.label ?? key;
}

/** Khoá vùng có hợp lệ (nằm trong danh sách tỉnh/thành đã khai báo) không. */
export function isKnownRegion(key: string | undefined): boolean {
  return !!key && !!PROVINCE_BY_KEY[key];
}
