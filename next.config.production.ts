import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hapus output: 'export' untuk menggunakan Node.js runtime
  // output: 'export', // ← HAPUS INI untuk production dengan Node.js
  
  trailingSlash: true,
  
  // Aktifkan Image Optimization untuk production
  images: {
    // unoptimized: false, // Default adalah false, jadi bisa dihapus
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "siprenpas.my.id",
        port: "",
        pathname: "/**",
      },
      // Tambahkan domain lain di sini jika perlu
    ],
  },
  
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // Optimasi untuk production
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;











