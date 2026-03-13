#!/bin/bash

# Exit immediately if a command exits with a non-zero status.
set -e

# Define the list of items to remove
items="node_modules dist pnpm-lock.yaml .pnpm-store"

# Loop through items, check if they exist, then delete
for item in $items; do
    if [ -e "$item" ]; then
        echo "  - Removing $item"
        rm -rf "$item"
    else
        echo "  - $item (not found, skipping)"
    fi
done

