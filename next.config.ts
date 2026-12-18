import type { NextConfig } from "next";

const storage = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL("/storage/v1/object/public/product-images/**", process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

const nextConfig: NextConfig = {
  // sharp dipakai di Server Action (optimasi foto produk) — biarkan Node memuatkannya.
  serverExternalPackages: ["sharp"],
  // Foto produk/bukti diterima sampai 5 MB (form menyebut 5 MB); default Next hanya 1 MB.
  experimental: {
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    remotePatterns: storage ? [storage] : [],
    dangerouslyAllowLocalIP: storage?.hostname === "127.0.0.1",
    maximumRedirects: 0,
  },
};

export default nextConfig;
