#!/usr/bin/env node

/**
 * This script demonstrates how to use Turborepo's Remote Cache feature.
 * It sets the necessary environment variables and runs builds to show cache hits.
 */

const { execSync } = require('child_process');
const { existsSync } = require('fs');
const path = require('path');

// Configuration
const TURBO_TOKEN = process.env.TURBO_TOKEN || 'your-token-here'; // Replace with your actual token or use env var
const TURBO_TEAM = 'my-team'; // Should match the "team" in turbo.json

// Ensure we're in the repository root
if (!existsSync(path.join(process.cwd(), 'turbo.json'))) {
  console.error('Error: This script must be run from the repository root');
  process.exit(1);
}

// Helper function to run commands with proper output
function runCommand(command, env = {}) {
  console.log(`\n> ${command}`);
  try {
    const output = execSync(command, {
      stdio: 'inherit',
      env: { ...process.env, ...env }
    });
    return output;
  } catch (error) {
    console.error(`Command failed: ${command}`);
    console.error(error.message);
    process.exit(1);
  }
}

// Main function
async function main() {
  console.log('=== Turborepo Remote Cache Test ===');
  
  // Clean any previous builds
  console.log('\n1. Cleaning previous builds...');
  runCommand('npx turbo clean');
  
  // First build - should be a cache miss
  console.log('\n2. Running first build (should be cache miss)...');
  runCommand('npx turbo build', {
    TURBO_TOKEN,
    TURBO_TEAM
  });
  
  // Second build - should be a cache hit
  console.log('\n3. Running second build (should be cache hit)...');
  runCommand('npx turbo build', {
    TURBO_TOKEN,
    TURBO_TEAM
  });
  
  // Run with --force flag to bypass cache
  console.log('\n4. Running build with --force flag (should bypass cache)...');
  runCommand('npx turbo build --force', {
    TURBO_TOKEN,
    TURBO_TEAM
  });
  
  console.log('\n=== Test Complete ===');
  console.log('If you saw cache hits in step 3, the Remote Cache is working correctly!');
  console.log('Note: You need a valid TURBO_TOKEN to use the Remote Cache with Vercel.');
  console.log('You can get a token from your Vercel account settings.');
}

main().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});