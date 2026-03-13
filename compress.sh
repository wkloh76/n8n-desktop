#!/bin/bash

# 1. Get Version from package.json (replace dots with underscores if you prefer, or keep dots for standard versioning)
# Using standard dots (1.0.0) is usually better for Windows users
VERSION=$(node -p "require('./package.json').version")

# 2. Find the folder name inside 'dist'
if [ ! -d "dist" ]; then
  echo "Error: 'dist' directory not found."
  exit 1
fi

SOURCE_DIR_NAME=$(find dist -mindepth 1 -maxdepth 1 -type d | head -n 1)
SOURCE_DIR_NAME=$(basename "$SOURCE_DIR_NAME")

if [ -z "$SOURCE_DIR_NAME" ]; then
  echo "Error: No folder found inside 'dist' to compress."
  exit 1
fi

# 3. Construct Filenames
# We change the extension to .tar.gz so Windows 11 can open it natively
OUTPUT_FILENAME="${SOURCE_DIR_NAME}-${VERSION}.tar.gz"
OUTPUT_PATH="dist/${OUTPUT_FILENAME}"

echo "Source: dist/${SOURCE_DIR_NAME}"
echo "Output: $OUTPUT_PATH"

# 4. Compress using standard tar + gzip (Native Windows 11 Support)
# -c: Create
# -z: Gzip compression
# -f: File
# -C dist: Change directory to 'dist' before archiving (so the folder is at the root of the archive)
tar czf "$OUTPUT_PATH" -C dist "$SOURCE_DIR_NAME"

echo "Successfully created: $OUTPUT_PATH"
echo "This file can be extracted natively on Windows 11."