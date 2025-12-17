/**
 * Script untuk fetch semua berita dari API dan generate paths untuk sitemap
 * Run: node scripts/generate-news-sitemap.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BASE_API_URL = process.env.BASE_API_URL || 'https://siprenpas.my.id/api';
const ENDPOINTS = {
  getAllPosts: (page = 1) => `/public/posts?page=${page}`,
};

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

    console.log(`\n✅ Total ${allSlugs.length} berita ditemukan\n`);
    return allSlugs;
  } catch (error) {
    console.error('❌ Error fetching news:', error.message);
    return [];
  }
}

async function generateNewsPaths() {
  const slugs = await getAllNewsSlugs();
  
  // Generate paths dalam format yang sesuai untuk next-sitemap
  const paths = slugs.map((slug) => ({
    loc: `/news/${slug}/`,
    lastmod: new Date().toISOString(),
    changefreq: 'weekly',
    priority: 0.8,
  }));

  // Save ke file JSON untuk digunakan oleh next-sitemap
  const outputPath = path.join(process.cwd(), 'public', 'news-paths.json');
  fs.writeFileSync(outputPath, JSON.stringify(paths, null, 2), 'utf8');
  
  console.log(`📝 Paths berita disimpan ke: ${outputPath}`);
  console.log(`📊 Total paths: ${paths.length}`);
  
  return paths;
}

// Run jika dipanggil langsung
if (require.main === module) {
  generateNewsPaths()
    .then((paths) => {
      console.log('\n✨ Sitemap paths generation selesai!');
      console.log(`   ${paths.length} halaman berita akan ditambahkan ke sitemap.`);
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}

module.exports = { generateNewsPaths, getAllNewsSlugs };

