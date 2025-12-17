// PM2 Ecosystem file untuk menjalankan Next.js app
// Usage: pm2 start ecosystem.config.js

module.exports = {
  apps: [
    {
      name: 'nextjs-app',
      script: 'npm',
      args: 'start',
      instances: 1, // Atau 'max' untuk cluster mode
      exec_mode: 'fork', // Atau 'cluster' untuk cluster mode
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      // Auto restart jika crash
      max_memory_restart: '300M',
      // Logging
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      // Watch (nonaktifkan di production untuk performa)
      watch: false,
      // Ignore watch
      ignore_watch: ['node_modules', 'logs', '.next'],
    },
  ],
};











