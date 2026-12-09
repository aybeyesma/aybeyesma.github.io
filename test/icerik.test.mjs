// İçerik kontrolü: gerekli bilgiler var mı, istenmeyenler yok mu?
// Çalıştırma: node test/icerik.test.mjs
import { readFileSync, existsSync } from "node:fs";

const kok = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", kok), "utf8");

const olmali = [
  "Esma Nur Aybey", "Ondokuz Mayıs Üniversitesi", "satisdm.com", "Tıkdefter", "vizo",
  "Prospekt", "Erişilebilir İstanbul", "DenizBank", "AR-GE Koordinatörü",
  "autora@autoraapp.com", "esma-nur-aybey-ab6960333", "github.com/aybeyesma",
  "instagram.com/esmanuraybey", "İstanbul / Samsun", "Tech İstanbul", "Kariyer.net",
  "Etkin Kampüs", "İTO",
];
const olmamali = [
  "ornek.com", "LeadFlow", "ChurnPulse", "FormPulse", "AnketAnaliz", "FaturaTakip",
  "4f5f5bbf", "cdn.tailwindcss.com", "googleusercontent.com", "unpkg.com",
  // Kullanıcı şu an veri analizi yapmıyor, öğreniyor: yapıyormuş gibi gösteren ifadeler olmamalı
  "veri analizi yapıyor", "Veriyi ve otomasyonu",
];

let hata = 0;
for (const s of olmali) if (!html.includes(s)) { console.log("EKSİK:", s); hata++; }
for (const s of olmamali) if (html.includes(s)) { console.log("OLMAMALI:", s); hata++; }

const gelistiriliyor = (html.match(/>Geliştiriliyor</g) || []).length;
if (gelistiriliyor !== 3) { console.log(`"Geliştiriliyor" etiketi 3 olmalı, ${gelistiriliyor} bulundu`); hata++; }

// Geliştirilen projelerin kartlarında bağlantı olmamalı
for (const ad of ["Tıkdefter", "vizo", "Prospekt"]) {
  const m = html.match(new RegExp(`<article[^>]*data-proje="${ad}"[\\s\\S]*?</article>`));
  if (!m) { console.log("KART YOK:", ad); hata++; continue; }
  if (/<a\s/.test(m[0])) { console.log("BAĞLANTI OLMAMALI:", ad); hata++; }
}

for (const f of ["stil.css", "site.js", "img/portre.jpg"])
  if (!existsSync(new URL(f, kok))) { console.log("DOSYA YOK:", f); hata++; }

console.log(hata ? `BAŞARISIZ (${hata})` : "GEÇTİ");
process.exit(hata ? 1 : 0);
