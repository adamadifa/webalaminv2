#!/bin/bash

# Script untuk stop Next.js app
# Usage: bash stop.sh

# Stop aplikasi dengan forever
forever stop npm start

# Atau jika menggunakan nohup, uncomment line ini:
# pkill -f "next start"

echo "✅ Application stopped!"











