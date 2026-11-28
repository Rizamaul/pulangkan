// Membuat ulang QR demo untuk tag PulangKan.
// Pemakaian:
//   npm install
//   npm run qr                                   (memakai https://pulangkan.vercel.app)
//   npm run qr -- https://pulangkan-id.vercel.app (bila nama proyek Vercel berbeda)
// Hasil: assets/qr-demo.svg (untuk halaman tag) dan assets/qr-demo.png (untuk dicetak/uji).
import QRCode from "qrcode";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const TOKEN = "qHL_dqNeCEZDJwrSt27RaA"; // harus sama dengan DEMO.token di assets/app.js dan nama folder t/<token>
const base = (process.argv[2] || "https://pulangkan.vercel.app").replace(/\/+$/, "");
const url = `${base}/t/${TOKEN}`;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Tingkat koreksi galat Q (±25%): tag tetap terbaca walau sedikit tergores atau terlipat.
const opts = { errorCorrectionLevel: "Q", margin: 4 };

await QRCode.toFile(join(root, "assets", "qr-demo.svg"), url, { ...opts, type: "svg" });
await QRCode.toFile(join(root, "assets", "qr-demo.png"), url, { ...opts, type: "png", width: 1200 });
console.log(`QR dibuat untuk: ${url}`);
