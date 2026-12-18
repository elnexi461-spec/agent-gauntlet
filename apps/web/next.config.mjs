/** @type {import('next').NextConfig} */
const nextConfig = {
  // The shared engine lives in sibling workspace packages written in TypeScript.
  transpilePackages: ['@gauntlet/core', '@gauntlet/scenarios', '@gauntlet/adapters'],
};
export default nextConfig;
