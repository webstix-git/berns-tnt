/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Preserve original asset behavior; no image optimizer required for <img>
  images: {
    unoptimized: true
  }
};

export default nextConfig;
