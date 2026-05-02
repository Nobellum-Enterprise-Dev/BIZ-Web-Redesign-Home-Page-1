#!/bin/bash
set -e

# Clean up any partially-renamed node_modules that can cause ENOTEMPTY errors
rm -rf node_modules/.vite-* 2>/dev/null || true

npm install --prefer-offline 2>/dev/null || npm install

npm run db:push
