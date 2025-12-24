#!/usr/bin/env node

const { node } = require('@bugsnag/source-maps');
const fs = require('fs');
const path = require('path');

async function uploadSourceMaps() {
  const apiKey = process.env.BUGSNAG_API_KEY;
  const appVersion = process.env.APP_VERSION || '1.0.0';
  const distDir = path.join(process.cwd(), 'dist');

  if (!apiKey) {
    console.error('❌ BUGSNAG_API_KEY environment variable is required');
    process.exit(1);
  }

  if (!fs.existsSync(distDir)) {
    console.error(
      '❌ dist directory not found. Please build the project first.',
    );
    process.exit(1);
  }

  console.log('🚀 Uploading source maps to Bugsnag...');
  console.log(`📦 App Version: ${appVersion}`);
  console.log(`📁 Directory: ${distDir}`);

  try {
    await node.uploadMultiple({
      apiKey,
      appVersion,
      directory: distDir,
      overwrite: true,
      projectRoot: process.cwd(),
    });

    console.log('✅ Source maps uploaded successfully!');
  } catch (error) {
    console.error('❌ Failed to upload source maps:', error.message);
    process.exit(1);
  }
}

uploadSourceMaps();
