# Bugsnag Source Maps Setup

This guide explains how to configure Bugsnag to show readable stack traces from your TypeScript source code instead of compiled JavaScript.

## 🎯 Problem

When errors occur in production, Bugsnag shows stack traces pointing to compiled JavaScript files:

```
Error: Something went wrong
    at /dist/apps/momiz-app-server/main.js:1:2845
    at /dist/apps/momiz-app-server/main.js:1:3156
```

This makes debugging difficult since you can't see the actual TypeScript source code.

## ✅ Solution

Upload source maps to Bugsnag so it can map compiled code back to your original TypeScript files:

```
Error: Something went wrong
    at YourService.someMethod (/src/services/your-service.ts:25:13)
    at YourController.handleRequest (/src/controllers/your-controller.ts:42:8)
```

## 🔧 Setup

### 1. Environment Variables

Add these to your environment:

```bash
# Required: Your Bugsnag API key
BUGSNAG_API_KEY=your_bugsnag_api_key_here

# Optional: App version for source map linking
APP_VERSION=1.0.0

# Required: Node environment
NODE_ENV=production
```

### 2. Source Maps are Already Configured

✅ TypeScript source maps are enabled in `tsconfig.json`
✅ Bugsnag service is configured with source map support
✅ Upload scripts are ready to use

## 🚀 Usage

### Option 1: Manual Upload (Development)

```bash
# Build the application
pnpm run build

# Upload source maps
BUGSNAG_API_KEY=your_key APP_VERSION=1.0.0 pnpm run sourcemap:upload
```

### Option 2: Automated Deployment

```bash
# Deploy with automatic source map upload
BUGSNAG_API_KEY=your_key ./scripts/deploy.sh
```

### Option 3: CI/CD Pipeline

Add to your GitHub Actions or CI/CD:

```yaml
- name: Deploy with Source Maps
  env:
    BUGSNAG_API_KEY: ${{ secrets.BUGSNAG_API_KEY }}
    APP_VERSION: ${{ github.sha }}
  run: |
    pnpm run build
    pnpm run sourcemap:upload
```

## 📝 Available Scripts

| Script                      | Description                        |
| --------------------------- | ---------------------------------- |
| `pnpm run build`            | Build application with source maps |
| `pnpm run sourcemap:upload` | Upload source maps to Bugsnag      |
| `pnpm run deploy:prod`      | Build + upload in one command      |
| `./scripts/deploy.sh`       | Complete deployment script         |

## 🔍 Verification

1. Deploy your application with source maps uploaded
2. Trigger an error in your application
3. Check Bugsnag dashboard - you should see:
   - Readable TypeScript file paths (`/src/...` instead of `/dist/...`)
   - Actual function names
   - Correct line numbers in your source code

## 🏗️ How it Works

1. **Build Time**: TypeScript compiler generates `.js.map` files alongside compiled `.js` files
2. **Deploy Time**: Source maps are uploaded to Bugsnag with a specific app version
3. **Runtime**: When errors occur, Bugsnag matches the error to the uploaded source maps
4. **Result**: Stack traces show original TypeScript code locations

## 🎛️ Configuration Options

The Bugsnag service supports several configuration options:

```typescript
// In your environment or Bugsnag dashboard
{
  apiKey: 'your-api-key',
  appVersion: '1.0.0',        // Links errors to specific source maps
  releaseStage: 'production', // Controls when Bugsnag is active
  projectRoot: process.cwd(), // Helps with file path resolution
}
```

## 🐛 Troubleshooting

### Source Maps Not Working

1. **Check app version**: Ensure `APP_VERSION` matches between runtime and upload
2. **Verify upload**: Check Bugsnag dashboard → Settings → Source Maps
3. **Check build**: Ensure `.js.map` files exist in `dist/` folder
4. **Environment**: Verify `BUGSNAG_API_KEY` is set correctly

### Stack Traces Still Showing Compiled Code

1. **Re-upload source maps**: Run `pnpm run sourcemap:upload` again
2. **Check release stage**: Ensure your environment matches `enabledReleaseStages`
3. **Verify version**: App version in runtime must match uploaded source maps

### Upload Fails

1. **API Key**: Verify your Bugsnag API key has upload permissions
2. **Network**: Check if your CI/CD can reach Bugsnag's upload endpoints
3. **Files**: Ensure `dist/` directory exists and contains `.js.map` files

## 📚 Resources

- [Bugsnag Source Maps Documentation](https://docs.bugsnag.com/build-integrations/js/source-maps-node/)
- [TypeScript Source Maps](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-1-5.html#source-map)
- [Node.js Source Map Support](https://nodejs.org/api/cli.html#--enable-source-maps)
