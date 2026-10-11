/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  allowedDevOrigins: [
    'localhost',
    '10.1.*.*',
    '127.0.0.1'
  ],
};

export default nextConfig;
