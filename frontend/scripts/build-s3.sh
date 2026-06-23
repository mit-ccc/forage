#!/usr/bin/env sh

set -e

# Set build target
export TARGET="STAGING"
export STAGING_BASE_URL="https://domain.com"
export VITE_API_BASE_URL="https://domain.com"

echo "Building forage..."
npm --prefix forage run build

echo "Cleaning dist/s3 contents..."

mkdir -p dist/s3
mkdir -p dist/s3/forage

# # Remove contents but not the directories themselves
# find dist/s3 -mindepth 1 -maxdepth 1 -exec rm -rf {} +

echo "Copying forage/dist to dist/s3/forage..."
cp -R forage/dist/* dist/s3/forage/

echo "S3 build complete."