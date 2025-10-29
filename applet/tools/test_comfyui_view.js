// Test the ComfyUI /view endpoint pattern suggested by RunComfy support
// Run this immediately after generating a video while the instance is still active

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load API key
function loadEnvFile(filename) {
  const filepath = join(__dirname, filename);
  if (existsSync(filepath)) {
    const content = readFileSync(filepath, 'utf-8');
    const match = content.match(/VITE_RUNCOMFY_API_KEY\s*=\s*["']?([^"'\n]+)["']?/);
    if (match) return match[1];
  }
  return null;
}

const API_KEY = 
  process.env.VITE_RUNCOMFY_API_KEY ||
  process.env.RUNCOMFY_API_KEY ||
  loadEnvFile('.env.local') ||
  loadEnvFile('.env');

if (!API_KEY) {
  console.error('❌ Error: API key not found');
  process.exit(1);
}

// Get request details from command line or use test values
const DEPLOYMENT_ID = process.argv[2] || '4b179577-10d9-4309-bf61-af0e1472945d';
const REQUEST_ID = process.argv[3] || '24d88c57-e03e-4c41-83f4-13252eed2dd3';

console.log('🧪 Testing ComfyUI /view Endpoint Pattern');
console.log('==========================================\n');
console.log(`Deployment ID: ${DEPLOYMENT_ID}`);
console.log(`Request ID: ${REQUEST_ID}`);
console.log('');

// Step 1: Get the result to extract file info and instance ID
console.log('📊 Step 1: Fetching result to get file info and instance_id...\n');

const RESULT_URL = `https://api.runcomfy.net/prod/v1/deployments/${DEPLOYMENT_ID}/requests/${REQUEST_ID}/result`;

try {
  const response = await fetch(RESULT_URL, {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    console.error(`❌ Failed to fetch result: ${response.status}`);
    process.exit(1);
  }

  const result = await response.json();
  const instanceId = result.instance_id;

  console.log(`✅ Instance ID: ${instanceId}\n`);

  // Find video files
  const videoFiles = [];
  if (result.outputs && typeof result.outputs === 'object') {
    for (const [nodeId, value] of Object.entries(result.outputs)) {
      if (value.gifs && Array.isArray(value.gifs)) {
        videoFiles.push(...value.gifs.map(gif => ({
          ...gif,
          nodeId
        })));
      }
    }
  }

  if (videoFiles.length === 0) {
    console.log('⚠️  No video files found in outputs');
    process.exit(0);
  }

  console.log(`📹 Found ${videoFiles.length} video file(s)\n`);

  // Test different URL patterns for each file
  for (const file of videoFiles) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${file.filename}`);
    console.log(`Type: ${file.type}, Subfolder: "${file.subfolder}"`);
    console.log(`${'='.repeat(60)}\n`);

    const patterns = [
      // Pattern 1: deployment-comfyui.runcomfy.com
      {
        name: 'Deployment subdomain',
        url: `https://${DEPLOYMENT_ID}-comfyui.runcomfy.com/view?filename=${file.filename}&subfolder=${file.subfolder || ''}&type=${file.type}`
      },
      // Pattern 2: instance-comfyui.runcomfy.com
      {
        name: 'Instance subdomain',
        url: `https://${instanceId}-comfyui.runcomfy.com/view?filename=${file.filename}&subfolder=${file.subfolder || ''}&type=${file.type}`
      },
      // Pattern 3: Via API proxy
      {
        name: 'API proxy /view',
        url: `https://api.runcomfy.net/prod/v1/instances/${instanceId}/view?filename=${file.filename}&subfolder=${file.subfolder || ''}&type=${file.type}`
      },
      // Pattern 4: Deployment proxy /view
      {
        name: 'Deployment proxy /view',
        url: `https://api.runcomfy.net/prod/v1/deployments/${DEPLOYMENT_ID}/instances/${instanceId}/view?filename=${file.filename}&subfolder=${file.subfolder || ''}&type=${file.type}`
      }
    ];

    for (const pattern of patterns) {
      console.log(`\n🔍 Testing: ${pattern.name}`);
      console.log(`URL: ${pattern.url}`);
      
      try {
        const testResponse = await fetch(pattern.url, {
          method: 'HEAD',
          headers: {
            'Authorization': `Bearer ${API_KEY}`
          }
        });

        console.log(`Status: ${testResponse.status} ${testResponse.statusText}`);
        
        if (testResponse.ok) {
          console.log(`✅ SUCCESS! This pattern works!`);
          console.log(`Content-Type: ${testResponse.headers.get('content-type')}`);
          console.log(`Content-Length: ${testResponse.headers.get('content-length')} bytes`);
          
          // Try to actually download it
          console.log('\n📥 Attempting full download...');
          const downloadResponse = await fetch(pattern.url, {
            headers: {
              'Authorization': `Bearer ${API_KEY}`
            }
          });
          
          if (downloadResponse.ok) {
            const buffer = await downloadResponse.arrayBuffer();
            console.log(`✅ Downloaded ${buffer.byteLength} bytes successfully!`);
            console.log(`\n🎉 WORKING URL PATTERN FOUND!`);
            console.log(`Pattern: ${pattern.name}`);
            console.log(`URL: ${pattern.url}`);
            return; // Exit on first success
          }
        } else {
          const errorText = await testResponse.text();
          console.log(`❌ Failed: ${errorText.substring(0, 100)}`);
        }
      } catch (err) {
        console.log(`❌ Error: ${err.message}`);
      }
    }
  }

  console.log('\n\n❌ None of the URL patterns worked');
  console.log('\n💡 This might mean:');
  console.log('  1. The instance has been terminated (ephemeral)');
  console.log('  2. Files are only accessible while instance is running');
  console.log('  3. The URL pattern is different than suggested');
  console.log('  4. Additional authentication is required');
  
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}

