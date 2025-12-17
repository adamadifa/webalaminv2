#!/bin/bash

# Script untuk start Next.js app dengan forever
# Usage: bash start.sh

# Set directory ke folder script
cd "$(dirname "$0")"

# Install forever jika belum ada (optional, bisa skip jika sudah global)
# npm install -g forever

# Create logs directory jika belum ada
mkdir -p logs

# Start aplikasi dengan forever
forever start -a -l logs/forever.log -o logs/out.log -e logs/err.log npm start

# Verifikasi
echo "Checking if app is running..."
sleep 2
forever list

echo ""
echo "✅ Application started!"
echo "📋 Logs:"
echo "   - Forever log: logs/forever.log"
echo "   - Output log: logs/out.log"
echo "   - Error log: logs/err.log"
echo ""
echo "🔧 Useful commands:"
echo "   - Stop: forever stop npm start"
echo "   - Restart: forever restart npm start"
echo "   - List: forever list"
echo "   - Logs: forever logs"











