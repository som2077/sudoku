#!/usr/bin/env bash
set -e

echo "🚀 Starting Sudoku King Local Production Build..."

# Ensure cache directories exist
mkdir -p /home/som2077/.eas-tmp
mkdir -p ./build-output

# Use local NVMe SSD (120 GB free) instead of /tmp RAM disk
export TMPDIR=/home/som2077/.eas-tmp
export _JAVA_OPTIONS="-Djava.io.tmpdir=/home/som2077/.eas-tmp"

# Allocate 6GB RAM to Gradle with G1GC to prevent R8 memory freezing
export GRADLE_OPTS="-Dorg.gradle.jvmargs='-Xmx6144m -XX:MaxMetaspaceSize=1024m -XX:+UseG1GC'"

# Run local EAS build
npx eas-cli build --platform android --profile production --local --output ./build-output/sudoku-king.aab
