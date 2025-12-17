module.exports = {
    siteUrl: 'https://persis80alamin.com',
    generateRobotsTxt: true,
    generateIndexSitemap: false, // Disable karena kita akan generate manual dengan script
    // Exclude paths yang tidak perlu di-index
    exclude: [
        '/dashboard',
        '/formulirpendaftaran',
        '/konfirmasipembayaran',
        '/login',
        '/register',
        '/api/*',
    ],
    robotsTxtOptions: {
        policies: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/dashboard', '/formulirpendaftaran', '/konfirmasipembayaran', '/api/*'],
            },
        ],
        additionalSitemaps: [
            'https://persis80alamin.com/sitemap.xml',
        ],
    },
    // Note: Halaman berita akan ditambahkan oleh script generate-sitemap-with-news.js
}; 