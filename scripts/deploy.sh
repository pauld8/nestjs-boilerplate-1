#!/bin/bash

set -e

echo "🚀 Starting deployment process..."

# Check required environment variables
if [ -z "$BUGSNAG_API_KEY" ]; then
    echo "❌ BUGSNAG_API_KEY environment variable is required"
    exit 1
fi

# Set app version from package.json or use provided version
if [ -z "$APP_VERSION" ]; then
    APP_VERSION=$(node -p "require('./package.json').version")
fi

echo "📦 App Version: $APP_VERSION"
echo "🏗️  Building application..."

# Build the application
pnpm run build

echo "✅ Build completed"

# Upload source maps to Bugsnag
echo "📤 Uploading source maps to Bugsnag..."
APP_VERSION=$APP_VERSION BUGSNAG_API_KEY=$BUGSNAG_API_KEY node scripts/upload-sourcemaps.js

echo "✅ Deployment completed successfully!"
echo "🎉 Your application is ready with full source map support!" 