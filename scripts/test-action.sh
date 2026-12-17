#!/usr/bin/env bash
#
# Test the Codepact action locally.
# Simulates a GitHub Actions environment.
#

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "Testing Codepact Action..."
echo ""

# Test 1: Clean workspace should pass
echo "Test 1: Clean workspace"
export INPUT_PATHS="examples/clean"
export INPUT_STRICT="true"
export INPUT_FAILONFINDINGS="true"
export INPUT_SUMMARY="false"

node src/action.js
if [ $? -eq 0 ]; then
    echo "✅ Clean workspace passed"
else
    echo "❌ Clean workspace failed"
    exit 1
fi
echo ""

# Test 2: Broken workspace should fail
echo "Test 2: Broken workspace"
export INPUT_PATHS="examples/broken"
export INPUT_STRICT="false"
export INPUT_FAILONFINDINGS="true"
export INPUT_SUMMARY="false"

node src/action.js
if [ $? -ne 0 ]; then
    echo "✅ Broken workspace correctly failed"
else
    echo "❌ Broken workspace should have failed"
    exit 1
fi
echo ""

# Test 3: Soft mode should not fail
echo "Test 3: Soft mode"
export INPUT_PATHS="examples/broken"
export INPUT_FAILONFINDINGS="false"
export INPUT_SUMMARY="false"

node src/action.js
if [ $? -eq 0 ]; then
    echo "✅ Soft mode passed (findings reported but not failed)"
else
    echo "❌ Soft mode failed"
    exit 1
fi
echo ""

# Test 4: Glob paths
echo "Test 4: Glob paths"
export INPUT_PATHS="examples/glob/*/src"
export INPUT_FAILONFINDINGS="false"
export INPUT_SUMMARY="false"

node src/action.js
if [ $? -eq 0 ]; then
    echo "✅ Glob paths passed"
else
    echo "❌ Glob paths failed"
    exit 1
fi
echo ""

echo "All tests passed! ✅"
