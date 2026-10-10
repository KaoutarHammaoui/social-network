/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  allowedDevOrigins: [
    'localhost',
    process.env.DEV_HOST, // Dynamically pulled from your command line / .env
  ].filter(Boolean),
};

export default nextConfig;
