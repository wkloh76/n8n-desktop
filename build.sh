#!/bin/bash

set -e

SERVICE_NAME="n8n-desktop-builder"

echo ""
echo "==========================================="
echo "Step 1: Cleaning Host"
echo "==========================================="
sudo -S bash ./clean.sh

echo "==========================================="
echo "Step 2: Nuclear Clean (Containers & Volumes)"
echo "==========================================="
docker compose down -v

echo ""
echo "==========================================="
echo "Step 3: Rebuilding Image"
echo "==========================================="
docker compose build --no-cache

echo ""
echo "==========================================="
echo "Step 4: Starting Container"
echo "==========================================="
docker compose up -d

echo ""
echo "==========================================="
echo "Docker images and container build completed!"
echo "==========================================="