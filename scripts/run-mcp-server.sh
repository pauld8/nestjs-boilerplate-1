#!/bin/bash

# Navigate to the project directory
cd "$(dirname "$0")/.."

# Ensure the MCP server is built
# echo "Building MCP server..."
# pnpm run mcp:build

# Set environment variables
export NODE_ENV=${NODE_ENV:-production}
export MCP_SERVER=true
export PORT=3001
export APP_VERSION=1.0.0
export DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/israel_railways_dev"
export REDIS_URL="redis://localhost:6379/1"
export BUGSNAG_API_KEY="ea5b5b0db4320ff7f85c7ffb537a8dac"

# Run the MCP server
echo "Starting Israel Railways MCP Server..."
echo "Available tools will be displayed once the server starts."
echo "Press Ctrl+C to stop the server."
echo ""

node dist/apps/israel-railways-bot-server/main.js --mcp 