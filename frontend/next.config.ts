import os from "node:os";
import type { NextConfig } from "next";

function getLocalNetworkOrigins(): string[] {
  const origins = new Set<string>([
    "localhost",
    "127.0.0.1",
    // Wildcard seluruh subnet LAN/Wi-Fi/Hotspot privat (RFC 1918)
    "192.168.*.*",
    "10.*.*.*",
    "172.*.*.*",
  ]);

  const interfaces = os.networkInterfaces();
  for (const list of Object.values(interfaces)) {
    for (const iface of list || []) {
      if (iface.family === "IPv4" && iface.address) {
        origins.add(iface.address);
      }
    }
  }

  const extra = process.env.ALLOWED_DEV_ORIGINS;
  if (extra) {
    extra
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((host) => origins.add(host));
  }

  return Array.from(origins);
}

const nextConfig: NextConfig = {
  // Wajib di Next.js 16 agar akses via IP Network (contoh: 192.168.100.27:3000)
  // tidak diblokir WebSocket HMR & debugChannel-nya saat React melakukan hydration.
  allowedDevOrigins: getLocalNetworkOrigins(),

  images: {
    unoptimized: true,
  },

  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async rewrites() {
    const backendOrigin = (
      process.env.BACKEND_API_ORIGIN || "http://127.0.0.1:8000"
    ).replace(/\/$/, "");

    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
      {
        source: "/storage/:path*",
        destination: `${backendOrigin}/storage/:path*`,
      },
    ];
  },
};

export default nextConfig;
