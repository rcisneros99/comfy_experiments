#!/bin/bash

# Test downloading a video file through different endpoint patterns

if [ -z "$RUNCOMFY_API_KEY" ] && [ -z "$VITE_RUNCOMFY_API_KEY" ]; then
    echo "❌ Error: API key not set"
    echo "Run: export RUNCOMFY_API_KEY='your_key' or VITE_RUNCOMFY_API_KEY='your_key'"
    exit 1
fi

API_KEY="${VITE_RUNCOMFY_API_KEY:-$RUNCOMFY_API_KEY}"
DEPLOYMENT_ID="4b179577-10d9-4309-bf61-af0e1472945d"
REQUEST_ID="24d88c57-e03e-4c41-83f4-13252eed2dd3"
FILENAME="WanVideoWrapper_VACE_startendframe_00017.mp4"
TYPE="output"

echo "🧪 Testing file download endpoints..."
echo "======================================"
echo ""

# Test 1: Direct file endpoint
echo "Test 1: /files/{type}/{filename}"
URL1="https://api.runcomfy.net/prod/v1/deployments/$DEPLOYMENT_ID/requests/$REQUEST_ID/files/$TYPE/$FILENAME"
echo "URL: $URL1"
echo "Testing HEAD request..."
curl -I -H "Authorization: Bearer $API_KEY" "$URL1" 2>&1 | head -20
echo ""
echo ""

# Test 2: Check if there's a download endpoint
echo "Test 2: Trying with /download path"
URL2="https://api.runcomfy.net/prod/v1/deployments/$DEPLOYMENT_ID/requests/$REQUEST_ID/download/$TYPE/$FILENAME"
echo "URL: $URL2"
curl -I -H "Authorization: Bearer $API_KEY" "$URL2" 2>&1 | head -20
echo ""
echo ""

# Test 3: Check instance proxy endpoint
echo "Test 3: Check status for instance_id"
STATUS_URL="https://api.runcomfy.net/prod/v1/deployments/$DEPLOYMENT_ID/requests/$REQUEST_ID/status"
echo "Getting instance_id from status..."
INSTANCE_ID=$(curl -s -H "Authorization: Bearer $API_KEY" "$STATUS_URL" | jq -r '.instance_id')
echo "Instance ID: $INSTANCE_ID"

if [ "$INSTANCE_ID" != "null" ] && [ -n "$INSTANCE_ID" ]; then
    echo ""
    echo "Test 4: Trying instance proxy endpoint"
    URL4="https://api.runcomfy.net/prod/v1/instances/$INSTANCE_ID/files/$TYPE/$FILENAME"
    echo "URL: $URL4"
    curl -I -H "Authorization: Bearer $API_KEY" "$URL4" 2>&1 | head -20
fi

echo ""
echo "✅ Done!"

