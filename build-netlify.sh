#!/bin/bash

# Netlify Build Script for Top Fan AI
set -e

echo "🚀 Starting Top Fan AI build for Netlify..."

# Set environment variables for build
export NODE_ENV=production
export NEXT_TELEMETRY_DISABLED=1
export SKIP_ENV_VALIDATION=true

# Check Node.js version
echo "📋 Node.js version: $(node --version)"
echo "📋 NPM version: $(npm --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Generate Prisma client (if database is available)
if [ -n "$DATABASE_URL" ]; then
    echo "🗄️ Generating Prisma client..."
    npx prisma generate || echo "⚠️ Prisma generation failed - continuing without database"
fi

# Build the application
echo "🔨 Building Next.js application..."
npm run build

echo "✅ Build completed successfully!"
