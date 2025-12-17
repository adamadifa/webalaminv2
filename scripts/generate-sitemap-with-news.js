/**
 * Script untuk generate sitemap.xml yang mencakup semua berita
 * Run setelah build: node scripts/generate-sitemap-with-news.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BASE_API_URL = process.env.BASE_API_URL || 'https://siprenpas.my.id/api';
const SITE_URL = 'https://persis80alamin.com';
const ENDPOINTS = {
  getAllPosts: (page = 1) => `/public/posts?page=${page}`,
};

// Daftar halaman statis
const staticPages = [
  { loc: '/', changefreq: 'daily', priority: 1.0 },
  { loc: '/news/', changefreq: 'daily', priority: 0.9 },
  { loc: '/fintren/', changefreq: 'monthly', priority: 0.8 },
  { loc: '/alamingottalent/', changefreq: 'monthly', priority: 0.7 },
];

async function getAllNewsSlugs() {
  try {
    console.log('📰 Fetching semua berita dari API...');
    let allSlugs = [];
    let currentPage = 1;
    let hasMorePages = true;

    while (hasMorePages) {
      try {
        const response = await axios.get(`${BASE_API_URL}${ENDPOINTS.getAllPosts(currentPage)}`, {
          timeout: 30000,
        });

        const posts = response.data?.data?.data || [];

        if (Array.isArray(posts) && posts.length > 0) {
          const slugs = posts
            .map((post) => post.slug)
            .filter((slug) => slug && slug.trim() !== '');

          allSlugs = [...allSlugs, ...slugs];
          console.log(`   ✓ Page ${currentPage}: ${slugs.length} berita ditemukan`);

          const lastPage = response.data?.data?.last_page || 1;
          if (currentPage >= lastPage) {
            hasMorePages = false;
          } else {
            currentPage++;
          }
        } else {
          hasMorePages = false;
        }
      } catch (err) {
        console.error(`   ✗ Error fetching page ${currentPage}:`, err.message);
        hasMorePages = false;
      }
    }

    console.log(`✅ Total ${allSlugs.length} berita ditemukan\n`);
    return allSlugs;
  } catch (error) {
    console.error('❌ Error fetching news:', error.message);
    return [];
  }
}

function generateSitemapXML(pages) {
  const now = new Date().toISOString();
  
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
`;

  pages.forEach((page) => {
    const fullUrl = `${SITE_URL}${page.loc}`;
    xml += `  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${page.lastmod || now}</lastmod>
    <changefreq>${page.changefreq || 'weekly'}</changefreq>
    <priority>${page.priority || 0.8}</priority>
  </url>
`;
  });

  xml += `</urlset>`;
  return xml;
}

async function generateSitemap() {
  try {
    console.log('🚀 Generating sitemap dengan semua berita...\n');

    // Fetch semua berita
    const newsSlugs = await getAllNewsSlugs();

    // Buat paths untuk berita
    const newsPages = newsSlugs.map((slug) => ({
      loc: `/news/${slug}/`,
      lastmod: new Date().toISOString(),
      changefreq: 'weekly',
      priority: 0.8,
    }));

    // Gabungkan dengan halaman statis
    const allPages = [...staticPages, ...newsPages];

    // Generate XML
    const sitemapXML = generateSitemapXML(allPages);

    // Save ke public folder
    const outputPath = path.join(process.cwd(), 'public', 'sitemap.xml');
    fs.writeFileSync(outputPath, sitemapXML, 'utf8');

    console.log(`✅ Sitemap berhasil di-generate!`);
    console.log(`   📄 File: ${outputPath}`);
    console.log(`   📊 Total pages: ${allPages.length}`);
    console.log(`      - Static pages: ${staticPages.length}`);
    console.log(`      - News pages: ${newsPages.length}`);
    console.log(`\n🔗 Sitemap URL: ${SITE_URL}/sitemap.xml`);
    console.log(`\n📋 Langkah selanjutnya:`);
    console.log(`   1. Submit sitemap ke Google Search Console`);
    console.log(`   2. URL: ${SITE_URL}/sitemap.xml`);
    console.log(`   3. Pastikan robots.txt mengizinkan crawling`);

    return allPages;
  } catch (error) {
    console.error('❌ Error generating sitemap:', error);
    throw error;
  }
}

// Run jika dipanggil langsung
if (require.main === module) {
  generateSitemap()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { generateSitemap, getAllNewsSlugs };

