/** @type {import('next').NextConfig} */

// Local preview without database credentials:
//   PREVIEW_API_ORIGIN=https://harshit-shakya-portfolio.vercel.app npm run dev
// proxies read-only data and uploads from the live site. Unset in production.
const previewOrigin = process.env.PREVIEW_API_ORIGIN;

const nextConfig = {
  allowedDevOrigins: ['192.168.1.2'],
  reactStrictMode: false,
  ...(previewOrigin && {
    async rewrites() {
      return {
        beforeFiles: [
          'admin/profile', 'admin/experiences', 'admin/projects', 'admin/showcase',
          'github-contributions', 'projects/:id',
        ].map((p) => ({ source: `/api/${p}`, destination: `${previewOrigin}/api/${p}` })),
      };
    },
  }),
};

export default nextConfig;
