/**
 * Script untuk regenerate sitemap via webhook atau cron job
 * 
 * Setup sebagai webhook di backend:
 * - Saat ada berita baru, backend bisa POST ke endpoint ini
 * - Atau setup cron job untuk regenerate berkala (contoh: setiap 1 jam)
 * 
 * Usage:
 * - Via HTTP: node scripts/webhook-regenerate-sitemap.js
 * - Via Cron: 0 * * * * cd /path/to/project && node scripts/webhook-regenerate-sitemap.js
 * - Via Webhook: Setup di server yang bisa execute script ini
 */

const { generateSitemap } = require('./generate-sitemap-with-news');
const https = require('https');
const http = require('http');

// Konfigurasi
const SITEMAP_REGENERATE_SECRET = process.env.SITEMAP_REGENERATE_SECRET || '';
const PORT = process.env.WEBHOOK_PORT || 3001;

// Function untuk regenerate sitemap
async function regenerateSitemap() {
  try {
    console.log('🔄 Regenerating sitemap...');
    await generateSitemap();
    console.log('✅ Sitemap regenerated successfully');
    return { success: true };
  } catch (error) {
    console.error('❌ Error regenerating sitemap:', error);
    throw error;
  }
}

// HTTP Server untuk webhook (optional - hanya jika perlu)
function createWebhookServer() {
  const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Secret-Key');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    // Only allow POST and GET
    if (req.method !== 'POST' && req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }

    // Check secret key if provided
    const secretKey = req.headers['x-secret-key'] || 
                     new URL(req.url, `http://${req.headers.host}`).searchParams.get('secret');
    
    if (SITEMAP_REGENERATE_SECRET && secretKey !== SITEMAP_REGENERATE_SECRET) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    try {
      console.log(`📥 Webhook triggered: ${req.method} ${req.url}`);
      const result = await regenerateSitemap();
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        message: 'Sitemap regenerated successfully',
        timestamp: new Date().toISOString()
      }));
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: 'Failed to regenerate sitemap',
        details: error.message
      }));
    }
  });

  return server;
}

// Main execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const mode = args[0] || 'once';

  if (mode === 'server' || mode === 'webhook') {
    // Run as webhook server
    const server = createWebhookServer();
    server.listen(PORT, () => {
      console.log(`🚀 Webhook server running on port ${PORT}`);
      console.log(`📡 Webhook URL: http://localhost:${PORT}`);
      console.log(`🔐 Secret key required: ${SITEMAP_REGENERATE_SECRET ? 'Yes' : 'No'}`);
      console.log('\n💡 Tips:');
      console.log('   - POST ke: http://localhost:${PORT}');
      console.log('   - Header: X-Secret-Key: your-secret-key');
      console.log('   - Atau query: ?secret=your-secret-key');
    });
  } else {
    // Run once (untuk cron job atau manual call)
    regenerateSitemap()
      .then(() => {
        console.log('✨ Done!');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ Error:', error);
        process.exit(1);
      });
  }
}

module.exports = { regenerateSitemap };

