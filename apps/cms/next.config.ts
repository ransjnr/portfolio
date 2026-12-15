import type { NextConfig } from 'next';
const config: NextConfig = {transpilePackages:['@portfolio/ui','@portfolio/content'],serverExternalPackages:['sharp','convex'],output:'standalone'};
export default config;
