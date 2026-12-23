import type { CapacitorConfig } from "@capacitor/cli";

// Alamat server Next.js yang dimuat aplikasi Android:
// - HP fisik (satu Wi-Fi): http://<IP-Wi-Fi-laptop>:3000 (cek dengan `ipconfig`)
// - Emulator Android Studio: set CAPACITOR_SERVER_URL=http://10.0.2.2:3000
// - Produksi (setelah deploy): set CAPACITOR_SERVER_URL=https://lazisnujombang.org
// Setelah mengubah alamat, jalankan ulang `npm run cap:sync` lalu build ulang APK.
const serverUrl = (
  process.env.CAPACITOR_SERVER_URL || "http://192.168.1.27:3000"
).trim();

const config: CapacitorConfig = {
  appId: "org.lazisnujombang.app",
  appName: "LAZISNU Jombang",
  webDir: "capacitor-www",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
  },
  android: {
    backgroundColor: "#006837",
    captureInput: true,
  },
};

export default config;
