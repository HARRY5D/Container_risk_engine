/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/risk/:path*',
        destination: `${process.env.RISK_API_URL ?? 'http://localhost:5000'}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;