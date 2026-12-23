// AcreTape sitesi — hesap çekirdeği (saf, DOM'suz). Katsayılar tanım gereği kesindir; uygulamadaki src/core/birim/birim.ts ile aynı.
export const FT = 0.3048;
export const M2 = { ac: 4046.8564224, ha: 10000, ft2: FT * FT, yd2: 9 * FT * FT, m2: 1, km2: 1e6, mi2: 640 * 4046.8564224 };
export const UZUNLUK = { ft: FT, yd: 3 * FT, m: 1 };

/** "1,250.5" → 1250.5. Boş, negatif ya da sayı olmayan girdi null döner. */
export function sayi(metin) {
  const t = String(metin ?? "").replace(/[,\s]/g, "");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Şeklin alanı m². Eksik ya da sıfır ölçüde null. */
export function sekilAlani(sekil, olculer, birim) {
  const k = UZUNLUK[birim];
  const [a, b, c] = olculer.map((x) => (x > 0 ? x * k : null));
  if (sekil === "rectangle") return a && b ? a * b : null;
  if (sekil === "triangle") return a && b ? (a * b) / 2 : null;
  if (sekil === "trapezoid") return a && b && c ? ((a + b) / 2) * c : null;
  if (sekil === "circle") return a ? Math.PI * (a / 2) ** 2 : null;
  return null;
}

export const cevir = (deger, kaynak, hedef) => (deger * M2[kaynak]) / M2[hedef];

/** Dikdörtgen arazinin çiti. oran = uzun kenar / kısa kenar. Kapılar düşülür, pay (%) eklenir. Sonuç ft. */
export function citBoyu({ alan, birim, oran = 1, kapi = 0, pay = 0 }) {
  if (!(alan > 0) || !(oran >= 1)) return null;
  const ft2 = cevir(alan, birim, "ft2");
  const kisa = Math.sqrt(ft2 / oran);
  const cevre = 2 * (kisa + kisa * oran);
  const net = Math.max(0, cevre - kapi);
  return { kisa, uzun: kisa * oran, cevre, net, alinacak: net * (1 + pay / 100) };
}

/** Büyük sayıda az, küçük sayıda çok basamak; sondaki sıfırlar yazılmaz. */
export function bicim(n, enCok) {
  const b = enCok ?? (n >= 1000 ? 0 : n >= 100 ? 1 : n >= 1 ? 2 : 4);
  return n.toLocaleString("en-US", { maximumFractionDigits: b });
}
