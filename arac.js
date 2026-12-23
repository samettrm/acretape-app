// Araç sayfalarının DOM bağı. Hesap hesap.js'te; burada yalnız okuma ve yazma var. Hiçbir girdi sunucuya gitmez.
import { sayi, sekilAlani, cevir, citBoyu, bicim, M2 } from "./hesap.js";
const f = document.querySelector("form[data-arac]");
const $ = (ad) => f.querySelector(`[data-${ad}]`);
const yaz = (ad, metin) => { $(ad).textContent = metin; };
const oku = (ad) => { const g = f.elements[ad]; const v = sayi(g.value); const bos = g.value.trim() === ""; g.closest(".kutu").classList.toggle("hatali", !bos && v === null); g.setAttribute("aria-invalid", String(!bos && v === null)); return v; };
const secili = (ad) => f.querySelector(`input[name=${ad}]:checked`).value;
const ALANLAR = { rectangle: ["Length", "Width"], triangle: ["Base", "Height"], trapezoid: ["Parallel side A", "Parallel side B", "Height"], circle: ["Diameter"] };
const YARDIM = { rectangle: "Enter measurements in feet.", triangle: "Enter feet. Height is at a right angle to the base.", trapezoid: "Enter feet. Height is the distance between the parallel sides.", circle: "Enter the distance across the circle in feet." };
const iki = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const acreYaz = (n) => (n > 0 && n < 0.1 ? bicim(n, 4) : iki(n));

const ARACLAR = {
  alan() {
    const s = f.elements.sekil ? secili("sekil") : "rectangle";
    const adlar = ALANLAR[s];
    [...f.querySelectorAll("[data-olcu]")].forEach((k, i) => { k.hidden = !adlar[i]; if (adlar[i]) k.querySelector("label").textContent = adlar[i]; });
    if ($("yardim")) yaz("yardim", YARDIM[s]);
    const m2 = sekilAlani(s, ["a", "b", "c"].slice(0, adlar.length).map(oku), "ft");
    yaz("ana", m2 === null ? "–" : acreYaz(m2 / M2.ac));
    yaz("sol", m2 === null ? "– ft²" : `${bicim(m2 / M2.ft2)} ft²`);
    yaz("sag", m2 === null ? "– ha" : `${acreYaz(m2 / M2.ha)} ha`);
  },
  cevir() {
    const v = oku("a"), k = f.elements.kaynak.value, h = f.elements.hedef.value;
    const ad = { ac: "ac", ha: "ha", ft2: "ft²", yd2: "yd²", m2: "m²", mi2: "mi²" };
    yaz("ana", v === null ? "–" : bicim(cevir(v, k, h), Math.abs(cevir(v, k, h)) < 1 ? 6 : 4));
    yaz("birim", ad[h]);
    yaz("sol", v === null ? "–" : `${bicim(cevir(v, k, "ft2"))} ft²`);
    yaz("sag", v === null ? "–" : `${bicim(cevir(v, k, "m2"))} m²`);
  },
  acre() {
    const v = oku("a"); const c = v ? citBoyu({ alan: v, birim: "ac" }) : null;
    yaz("ana", c ? bicim(c.kisa, 1) : "–");
    yaz("sol", c ? `${bicim(cevir(v, "ac", "ft2"))} ft²` : "– ft²");
    yaz("sag", c ? `${bicim(cevir(v, "ac", "ha"), 2)} ha` : "– ha");
  },
  cit() {
    const v = oku("a"), kapi = oku("b") ?? 0, pay = oku("c") ?? 0;
    const c = v ? citBoyu({ alan: v, birim: "ac", oran: Number(secili("oran")), kapi, pay }) : null;
    yaz("ana", c ? bicim(Math.ceil(c.alinacak - 1e-9)) : "–");
    yaz("sol", c ? `Perimeter ${bicim(c.cevre, 0)} ft` : "–");
    yaz("sag", c ? `Sides ${bicim(c.kisa, 0)} × ${bicim(c.uzun, 0)} ft` : "–");
  },
};
const calistir = ARACLAR[f.dataset.arac];
f.addEventListener("input", calistir);
f.addEventListener("change", calistir);
f.addEventListener("submit", (e) => e.preventDefault());
calistir();
