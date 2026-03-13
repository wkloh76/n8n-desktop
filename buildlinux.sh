#!/bin/bash

set -e

SERVICE_NAME="n8n-desktop-builder"

echo ""
echo "==========================================="
echo "Step 1: Cleaning Host"
echo "==========================================="
sudo bash ./clean.sh

echo ""
echo "==========================================="
echo "Step 2-4: Inside Container Build"
echo "==========================================="

docker compose exec -T "$SERVICE_NAME" bash -c '
set -e

echo ""
echo "-> 2. Verifying pnpm version..."
pnpm --version

echo ""
echo "-> 3. Installing dependencies (Verbose)..."
pnpm install

echo ""
echo "-> 4. Executing build..."
pnpm run package:linux:x64
rm -rf dist/n8n-Desktop-linux-x64/resources/app.asar.unpacked/node_modules/.pnpm
echo ""
echo "Build finished."
exit
'

echo ""
echo "==========================================="
echo "Step 5: Change the onwership..."
echo "==========================================="
sudo chown -R $USER:$USER dist

echo ""
echo "==========================================="
echo "Step 6: Compress project..."
echo "==========================================="
bash ./compress.sh

echo ""
echo "==========================================="
echo "All operations completed!"
echo "==========================================="