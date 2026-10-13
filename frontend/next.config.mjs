/** @type {import('next').NextConfig} */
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
                destination: "http://localhost:8080/:path*",
            },
        ];
    },
};

export default nextConfig;
