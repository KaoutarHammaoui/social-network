/** @type {import('next').NextConfig} */
const internalApiUrl = process.env.INTERNAL_API_URL || "http://localhost:8080";

const nextConfig = {
  /* config options here */
  reactCompiler: true,
  allowedDevOrigins: [
    'localhost',
    '10.*.*.*',
    '127.0.0.1'
  ],
  async rewrites() {
        return [
            {
                source: "/media/:path*",
                destination: `${internalApiUrl}/:path*`,
            },
        ];
    },
};

export default nextConfig;
