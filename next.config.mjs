/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  async rewrites() {
    const adminUrl = (process.env.ADMIN_URL || "http://localhost:3001").replace(/\/+$/, "");
    return [
      {
        // La PWA tiene basePath "/admin": el destino DEBE conservar el prefijo.
        source: "/admin/:path*",
        destination: `${adminUrl}/admin/:path*`,
      },
      {
        source: "/admin-sw.js",
        destination: `${adminUrl}/admin/sw.js`,
      },
    ];
  },
};

export default nextConfig;
