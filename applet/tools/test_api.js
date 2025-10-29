// Test RunComfy API to see what the actual response structure is
// This script reads from .env files or uses VITE_RUNCOMFY_API_KEY env var

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try to read API key from .env files
function loadEnvFile(filename) {
  const filepath = join(__dirname, filename);
  if (existsSync(filepath)) {
    const content = readFileSync(filepath, 'utf-8');
    const match = content.match(/VITE_RUNCOMFY_API_KEY\s*=\s*["']?([^"'\n]+)["']?/);
    if (match) {
      return match[1];
    }
  }
  return null;
}

// Get API key from various sources
const API_KEY = 
  process.env.VITE_RUNCOMFY_API_KEY ||
  process.env.RUNCOMFY_API_KEY ||
  loadEnvFile('.env.local') ||
  loadEnvFile('.env');

if (!API_KEY) {
  console.error('❌ Error: API key not found');
  console.error('');
  console.error('Please set VITE_RUNCOMFY_API_KEY in one of these ways:');
  console.error('  1. Create a .env or .env.local file with: VITE_RUNCOMFY_API_KEY=your_key');
  console.error('  2. Run: VITE_RUNCOMFY_API_KEY="your_key" node test_api.js');
  console.error('  3. Export: export VITE_RUNCOMFY_API_KEY="your_key"');
  process.exit(1);
}

// From your console logs
const DEPLOYMENT_ID = '4b179577-10d9-4309-bf61-af0e1472945d';
const REQUEST_ID = '24d88c57-e03e-4c41-83f4-13252eed2dd3';

console.log('🔍 Testing RunComfy API Response Structure');
console.log('==========================================\n');
console.log(`Deployment ID: ${DEPLOYMENT_ID}`);
console.log(`Request ID: ${REQUEST_ID}`);
console.log(`API Key: ${API_KEY.substring(0, 8)}...`);
console.log('');

const RESULT_URL = `https://api.runcomfy.net/prod/v1/deployments/${DEPLOYMENT_ID}/requests/${REQUEST_ID}/result`;

console.log('📊 Fetching result from /result endpoint');
console.log('---');
console.log(`URL: ${RESULT_URL}\n`);

try {
  const response = await fetch(RESULT_URL, {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    console.error(`❌ API Error: ${response.status} ${response.statusText}`);
    const errorText = await response.text();
    console.error(`Response: ${errorText}`);
    process.exit(1);
  }

  const result = await response.json();
  
  console.log('📦 Full Response:');
  console.log('=================');
  console.log(JSON.stringify(result, null, 2));
  console.log('\n');

  // Check for outputs
  if (result.outputs && typeof result.outputs === 'object') {
    console.log('📊 Analyzing outputs structure:');
    console.log('================================\n');

    for (const [key, value] of Object.entries(result.outputs)) {
      console.log(`\n🔑 outputs.${key}:`);
      
      // Check for gifs
      if (value.gifs && Array.isArray(value.gifs)) {
        console.log(`  Found ${value.gifs.length} gif(s):`);
        value.gifs.forEach((gif, idx) => {
          console.log(`\n  📹 Gif #${idx + 1}:`);
          console.log(`     Fields: ${Object.keys(gif).join(', ')}`);
          console.log(`     Full object:`, JSON.stringify(gif, null, 6));
          
          if (gif.url) {
            console.log(`     ✅ DIRECT URL FOUND: ${gif.url}`);
          } else {
            console.log(`     ❌ NO URL FIELD - Only has: ${Object.keys(gif).join(', ')}`);
          }
        });
      }
      
      // Check for images
      if (value.images && Array.isArray(value.images)) {
        console.log(`  Found ${value.images.length} image(s):`);
        value.images.forEach((img, idx) => {
          console.log(`\n  🖼️  Image #${idx + 1}:`);
          console.log(`     Fields: ${Object.keys(img).join(', ')}`);
          if (img.url) {
            console.log(`     ✅ DIRECT URL FOUND: ${img.url}`);
          } else {
            console.log(`     ❌ NO URL FIELD - Only has: ${Object.keys(img).join(', ')}`);
          }
        });
      }
    }
  } else {
    console.log('⚠️  No outputs object found in response');
  }

  console.log('\n\n✅ Test Complete!');
  
} catch (error) {
  console.error('❌ Error:', error.message);
  console.error(error.stack);
  process.exit(1);
}

