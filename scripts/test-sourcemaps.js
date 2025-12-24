#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function testSourceMaps() {
  console.log('🔍 Testing source map configuration...\n');

  // Check if dist directory exists
  const distDir = path.join(process.cwd(), 'dist');
  if (!fs.existsSync(distDir)) {
    console.log('❌ dist/ directory not found. Run `pnpm run build` first.');
    return false;
  }

  // Find .js.map files
  const findSourceMaps = (dir) => {
    const files = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const filePath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...findSourceMaps(filePath));
      } else if (entry.name.endsWith('.js.map')) {
        files.push(filePath);
      }
    }
    return files;
  };

  const sourceMaps = findSourceMaps(distDir);

  if (sourceMaps.length === 0) {
    console.log('❌ No source map files (.js.map) found in dist/');
    console.log(
      '   Make sure TypeScript is configured to generate source maps.',
    );
    return false;
  }

  console.log(`✅ Found ${sourceMaps.length} source map files:`);
  sourceMaps.forEach((file) => {
    const relativePath = path.relative(process.cwd(), file);
    console.log(`   📄 ${relativePath}`);
  });

  // Check tsconfig.json
  const tsconfigPath = path.join(process.cwd(), 'tsconfig.json');
  if (fs.existsSync(tsconfigPath)) {
    const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
    if (tsconfig.compilerOptions?.sourceMap) {
      console.log('✅ TypeScript source maps enabled in tsconfig.json');
    } else {
      console.log('⚠️  Source maps not explicitly enabled in tsconfig.json');
    }
  }

  // Check environment variables
  console.log('\n🔧 Environment Check:');
  if (process.env.BUGSNAG_API_KEY) {
    console.log('✅ BUGSNAG_API_KEY is set');
  } else {
    console.log('❌ BUGSNAG_API_KEY is not set');
  }

  if (process.env.APP_VERSION) {
    console.log(`✅ APP_VERSION is set: ${process.env.APP_VERSION}`);
  } else {
    console.log('⚠️  APP_VERSION is not set (will use default: 1.0.0)');
  }

  console.log('\n📋 Next Steps:');
  console.log('1. Set BUGSNAG_API_KEY in your environment');
  console.log('2. Run: pnpm run sourcemap:upload');
  console.log('3. Deploy your application');
  console.log('4. Check Bugsnag dashboard for readable stack traces');

  return true;
}

testSourceMaps();
